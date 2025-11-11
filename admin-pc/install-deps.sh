#!/bin/bash

# 安装缺失的依赖
echo "正在安装 jsonwebtoken..."
pnpm add jsonwebtoken

echo "正在安装 @types/jsonwebtoken..."
pnpm add -D @types/jsonwebtoken

echo "依赖安装完成！"
