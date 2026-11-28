#!/bin/sh
# khởi tạo dữ liệu lần đầu
set -eu

sed -e '/^[[:space:]]*CREATE DATABASE/Id' -e '/^[[:space:]]*USE /Id' /opt/seed/database.sql \
  | MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot "$MYSQL_DATABASE"
