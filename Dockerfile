FROM docker.io/library/nginx:stable-alpine

ENV NGINX_ENVSUBST_FILTER=^UPSTREAM_ \
    UPSTREAM_MBG1=http://52.87.56.189:8081 \
    UPSTREAM_MBG2=http://54.198.37.238:8082 \
    UPSTREAM_MBG3=http://52.206.144.46:8083 \
    UPSTREAM_MBG4=http://44.210.155.137 \
    UPSTREAM_MBG5=http://100.60.216.213:8085 \
    UPSTREAM_PROFILE=http://18.205.125.141

COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY dist /usr/share/nginx/html

EXPOSE 80