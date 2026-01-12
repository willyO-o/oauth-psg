docker run  -p 127.0.0.1:8080:8080 `
   -e KC_BOOTSTRAP_ADMIN_USERNAME=admin `
   -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin `
   -v C:/Users/Wonka/Desktop/prueba/keycloack/themes/:/opt/keycloak/themes `
   quay.io/keycloak/keycloak:26.5.0 `
   start-dev `
   --spi-theme-static-max-age=-1 `
   --spi-theme-cache-themes=false `
   --spi-theme-cache-templates=false

docker run  -p 127.0.0.1:8080:8080 `
   -e KC_BOOTSTRAP_ADMIN_USERNAME=admin `
   -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin `
   -v C:/Users/willy/Desktop/docker/tmas/keycloack/themes/:/opt/keycloak/themes `
   quay.io/keycloak/keycloak:26.5.0 `
   start-dev `
   --spi-theme-static-max-age=-1 `
   --spi-theme-cache-themes=false `
   --spi-theme-cache-templates=false