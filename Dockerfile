
FROM php:8.2-apache

# Installer la dependance necessaire a mbstring
RUN apt-get update && apt-get install -y libonig-dev \
    && docker-php-ext-install mbstring \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Activer le module Apache Rewrite
RUN a2enmod rewrite

# Copier le projet dans Apache
COPY . /var/www/html/

# Donner les droits au dossier data
RUN chown -R www-data:www-data /var/www/html/data \
    && chmod -R 775 /var/www/html/data

EXPOSE 80