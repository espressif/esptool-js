#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import console from "node:console";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const includeDir = join(root, "native", "esp-serial-flasher", "include");
const source = '#include "esp_loader.h"\n';

function available(command) {
  return spawnSync(command, ["--version"], { stdio: "ignore" }).status === 0;
}

const compiler = process.env.CLANG ?? (available("emcc") ? "emcc" : available("clang") ? "clang" : null);
if (!compiler) {
  throw new Error("Clang is required to regenerate the esp-serial-flasher API (activate emsdk first)");
}

const astResult = spawnSync(
  compiler,
  ["-x", "c", "-std=c11", "-I", includeDir, "-Xclang", "-ast-dump=json", "-fsyntax-only", "-"],
  {
    input: source,
    encoding: "utf8",
    maxBuffer: 128 * 1024 * 1024,
  },
);

if (astResult.status !== 0) {
  process.stderr.write(astResult.stderr ?? "");
  throw new Error(`${compiler} failed to parse esp_loader.h`);
}

const ast = JSON.parse(astResult.stdout);
const nodesById = new Map();
const typedefs = new Map();

function visit(node) {
  if (!node || typeof node !== "object") {
    return;
  }
  if (node.id) {
    nodesById.set(node.id, node);
  }
  if (node.kind === "TypedefDecl" && node.name) {
    typedefs.set(node.name, node);
  }
  for (const child of node.inner ?? []) {
    visit(child);
  }
}
visit(ast);

function declarationForTypedef(name, typeKind) {
  const typedef = typedefs.get(name);
  const type = typedef?.inner?.find((node) => node.kind === typeKind);
  const declaration = type?.decl?.id ? nodesById.get(type.decl.id) : undefined;
  if (!declaration) {
    throw new Error(`Unable to find ${typeKind} for ${name}`);
  }
  return declaration;
}

function findConstantValue(node) {
  if (!node || typeof node !== "object") {
    return undefined;
  }
  if ((node.kind === "ConstantExpr" || node.kind === "IntegerLiteral") && node.value !== undefined) {
    return Number(node.value);
  }
  for (const child of node.inner ?? []) {
    const value = findConstantValue(child);
    if (value !== undefined) {
      return value;
    }
  }
  return undefined;
}

function enumConstants(name) {
  const declaration = declarationForTypedef(name, "EnumType");
  let nextValue = 0;
  return (declaration.inner ?? [])
    .filter((node) => node.kind === "EnumConstantDecl")
    .map((node) => {
      const value = findConstantValue(node) ?? nextValue;
      nextValue = value + 1;
      return { cName: node.name, value };
    });
}

function structFields(name) {
  return (declarationForTypedef(name, "RecordType").inner ?? [])
    .filter((node) => node.kind === "FieldDecl")
    .map((node) => ({ cName: node.name, cType: node.type.qualType }));
}

function snakeToCamel(name) {
  return name.replace(/_([a-z0-9])/g, (_match, character) => character.toUpperCase());
}

function snakeToPascal(name) {
  const camel = snakeToCamel(name);
  return camel.charAt(0).toUpperCase() + camel.slice(1);
}

function chipTsName(cName) {
  if (cName === "ESP_UNKNOWN_CHIP") {
    return "Unknown";
  }
  return cName.replace(/_CHIP$/, "").replace(/^ESP/, "Esp");
}

function chipDisplayName(cName) {
  if (cName === "ESP_UNKNOWN_CHIP") {
    return "Unknown";
  }
  return cName.replace(/_CHIP$/, "").replace(/^(ESP32)([A-Z][0-9]+)$/, "$1-$2");
}

function errorTsName(cName) {
  if (cName === "ESP_LOADER_SUCCESS") {
    return "Success";
  }
  return snakeToPascal(cName.replace(/^ESP_LOADER_ERROR_/, "").toLowerCase());
}

const targetConstants = enumConstants("target_chip_t");
const maxChip = targetConstants.find(({ cName }) => cName === "ESP_MAX_CHIP");
if (!maxChip) {
  throw new Error("target_chip_t no longer contains ESP_MAX_CHIP");
}
const targets = targetConstants.filter(({ cName }) => cName !== "ESP_MAX_CHIP");
const errors = enumConstants("esp_loader_error_t");

const securityFields = structFields("esp_loader_target_security_info_t");
const targetField = securityFields.shift();
const ecoField = securityFields.shift();
if (targetField?.cName !== "target_chip" || targetField.cType !== "target_chip_t") {
  throw new Error("Security info must begin with target_chip_t target_chip");
}
if (ecoField?.cName !== "eco_version" || ecoField.cType !== "uint32_t") {
  throw new Error("Security info must contain uint32_t eco_version after target_chip");
}

let nextSecurityBit = 0;
const securityProperties = securityFields.map((field) => {
  const arrayMatch = /^_Bool\[(\d+)\]$/.exec(field.cType);
  if (field.cType === "_Bool") {
    const bit = nextSecurityBit++;
    return { ...field, tsName: snakeToCamel(field.cName), tsType: "boolean", bits: [bit] };
  }
  if (arrayMatch) {
    const length = Number(arrayMatch[1]);
    const bits = Array.from({ length }, () => nextSecurityBit++);
    return {
      ...field,
      tsName: snakeToCamel(field.cName),
      tsType: `[${Array.from({ length }, () => "boolean").join(", ")}]`,
      bits,
    };
  }
  throw new Error(`Unsupported security field ${field.cName}: ${field.cType}`);
});

if (nextSecurityBit > 32) {
  throw new Error(`Security info requires ${nextSecurityBit} flags; the stable WASM record supports 32`);
}

const generatedNotice = `Generated by scripts/generate-esp-api.mjs from esp-serial-flasher public headers.
 * Do not edit by hand.`;

const ts = `/**
 * ${generatedNotice}
 */

/** Values from target_chip_t in esp_loader.h. */
export enum TargetChip {
${targets.map(({ cName, value }) => `  ${chipTsName(cName)} = ${value},`).join("\n")}
}

export const TARGET_CHIP_COUNT = ${maxChip.value};

const TARGET_CHIP_NAMES: Readonly<Record<number, string>> = {
${targets.map(({ cName, value }) => `  ${value}: "${chipDisplayName(cName)}",`).join("\n")}
};

export function targetChipName(chip: number): string {
  return TARGET_CHIP_NAMES[chip] ?? \`ESP target \${chip}\`;
}

/** Values from esp_loader_error_t in esp_loader_error.h. */
export enum EspLoaderError {
${errors.map(({ cName, value }) => `  ${errorTsName(cName)} = ${value},`).join("\n")}
}

const ESP_LOADER_ERROR_NAMES: Readonly<Record<number, string>> = {
${errors.map(({ cName, value }) => `  ${value}: "${cName}",`).join("\n")}
};

export function espLoaderErrorName(code: number): string {
  return ESP_LOADER_ERROR_NAMES[code] ?? \`ESP_LOADER_ERROR_\${code}\`;
}

/** Stable JavaScript representation of esp_loader_target_security_info_t. */
export interface SecurityInfo {
  targetChip: TargetChip;
  ecoVersion: number;
${securityProperties.map(({ tsName, tsType }) => `  ${tsName}: ${tsType};`).join("\n")}
}

/** Three uint32_t words: target, ECO version and generated boolean flags. */
export const SECURITY_INFO_BYTES = 12;

const enum SecurityFlag {
${securityProperties
  .flatMap(({ tsName, bits }) =>
    bits.map((bit, index) => `  ${snakeToPascal(tsName)}${bits.length > 1 ? index : ""} = 1 << ${bit},`),
  )
  .join("\n")}
}

export function decodeSecurityInfo(buf: Uint8Array): SecurityInfo {
  if (buf.byteLength < SECURITY_INFO_BYTES) {
    throw new RangeError(\`Security info requires \${SECURITY_INFO_BYTES} bytes, got \${buf.byteLength}\`);
  }
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const flags = view.getUint32(8, true);
  const has = (flag: SecurityFlag): boolean => (flags & flag) !== 0;
  return {
    targetChip: view.getUint32(0, true) as TargetChip,
    ecoVersion: view.getUint32(4, true),
${securityProperties
  .map(({ tsName, bits }) =>
    bits.length === 1
      ? `    ${tsName}: has(SecurityFlag.${snakeToPascal(tsName)}),`
      : `    ${tsName}: [
${bits.map((_bit, index) => `      has(SecurityFlag.${snakeToPascal(tsName)}${index}),`).join("\n")}
    ],`,
  )
  .join("\n")}
  };
}
`;

const c = `/*
 * ${generatedNotice}
 */

enum {
${securityProperties
  .flatMap(({ cName, bits }) =>
    bits.map(
      (bit, index) => `  FLASHER_SEC_${cName.toUpperCase()}${bits.length > 1 ? `_${index}` : ""} = 1u << ${bit},`,
    ),
  )
  .join("\n")}
};

static uint32_t flasher_security_flags(const esp_loader_target_security_info_t *info)
{
  uint32_t flags = 0;
${securityProperties
  .flatMap(({ cName, bits }) =>
    bits.map(
      (_bit, index) =>
        `  if (info->${cName}${bits.length > 1 ? `[${index}]` : ""}) { flags |= FLASHER_SEC_${cName.toUpperCase()}${bits.length > 1 ? `_${index}` : ""}; }`,
    ),
  )
  .join("\n")}
  return flags;
}
`;

const tsPath = join(root, "src", "generated", "espSerialFlasher.ts");
const cPath = join(root, "native", "generated", "security_info.inc");
mkdirSync(dirname(tsPath), { recursive: true });
mkdirSync(dirname(cPath), { recursive: true });
writeFileSync(tsPath, ts);
writeFileSync(cPath, c);
console.log(`Generated ${tsPath}`);
console.log(`Generated ${cPath}`);
