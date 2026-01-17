#!/bin/bash

echo "🚀 Next.js Fullstack Docker 项目启动器"

case "$1" in
    "dev")
        echo "启动开发环境..."
        docker-compose up --build
        ;;
    "prod")
        echo "启动生产环境..."
        docker-compose -f docker-compose.prod.yml up --build -d
        ;;
    "stop")
        echo "停止所有服务..."
        docker-compose down
        ;;
    "logs")
        echo "查看日志..."
        docker-compose logs -f
        ;;
    "clean")
        echo "清理Docker资源..."
        docker-compose down -v
        docker system prune -f
        ;;
    *)
        echo "使用方法: ./start.sh [dev|prod|stop|logs|clean]"
        ;;
esac
