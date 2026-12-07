# Emscripten build for the WASM port.
#
# CMAKE_BUILD_TYPE is set explicitly. Without it Emscripten compiles at -O0 and
# no Binaryen optimisation runs, which matters here: Asyncify instruments
# whatever the compiler left behind.
#
# Calls that take only scalars are exported straight from esp_loader_*. Calls
# that take a struct go through a flasher_* wrapper in wasm_port.c, so no struct
# layout is mirrored in TypeScript.
#
# private_include is not on the include path: wasm_port.c uses only the public
# headers.
#
# ASYNCIFY_IGNORE_INDIRECT is deliberately not set. esp-serial-flasher
# dispatches every port op through port->ops->fn, so ignoring indirect calls
# would leave read/write uninstrumented.

cmake_minimum_required(VERSION 3.22)
project(esp_flasher_wasm C)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)

if(NOT CMAKE_BUILD_TYPE)
  set(CMAKE_BUILD_TYPE Release CACHE STRING "" FORCE)
endif()

# esp-serial-flasher: user-defined port (implemented in wasm_port.c)
set(PORT USER_DEFINED)

add_subdirectory(esp-serial-flasher)

add_executable(esp_flasher wasm_port.c)

target_include_directories(esp_flasher PRIVATE
  ${CMAKE_CURRENT_SOURCE_DIR}
  ${CMAKE_CURRENT_SOURCE_DIR}/esp-serial-flasher/include
)

target_link_libraries(esp_flasher PRIVATE flasher)

set(EXPORTED_FUNCTIONS
  ["_esp_loader_init_serial","_esp_loader_deinit","_esp_loader_get_target","_esp_loader_change_transmission_rate","_esp_loader_flash_detect_size","_esp_loader_flash_erase","_esp_loader_flash_erase_region","_esp_loader_flash_read","_esp_loader_flash_verify_known_md5","_esp_loader_read_mac","_esp_loader_write_register","_esp_loader_read_register","_esp_loader_reset_target","_flasher_port_new","_flasher_port_delete","_flasher_session_new","_flasher_session_delete","_flasher_connect","_flasher_connect_with_stub","_flasher_connect_secure_download","_flasher_flash_start","_flasher_flash_write","_flasher_flash_finish","_flasher_flash_deflate_start","_flasher_flash_deflate_write","_flasher_flash_deflate_finish","_flasher_mem_start","_flasher_mem_write","_flasher_mem_finish","_flasher_get_security_info","_malloc","_free"]
)

set(EXPORTED_RUNTIME_METHODS
  ["cwrap","getValue","setValue","HEAP8","HEAPU8","HEAPU32","UTF8ToString"]
)

target_link_options(esp_flasher PRIVATE
  "-sWASM=1"
  "-sMODULARIZE=1"
  "-sEXPORT_ES6=1"
  "-sEXPORT_NAME=createEspFlasherModule"
  "-sEXPORTED_FUNCTIONS=${EXPORTED_FUNCTIONS}"
  "-sEXPORTED_RUNTIME_METHODS=${EXPORTED_RUNTIME_METHODS}"
  "-sALLOW_MEMORY_GROWTH=1"
  "-sASYNCIFY"
  "-sENVIRONMENT=web,node"
)

set_target_properties(esp_flasher PROPERTIES SUFFIX ".js")
