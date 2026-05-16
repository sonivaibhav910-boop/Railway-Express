# Nginx base image use karo
FROM nginx:alpine

# Website files copy karo
COPY index.html /usr/share/nginx/html/
COPY style.css /usr/share/nginx/html/
COPY main.js /usr/share/nginx/html/

# Port expose karo
EXPOSE 80

# Nginx start hoga
CMD ["nginx", "-g", "daemon off;"]
