# 每日英练 Daily English

一个面向英语开口困难用户的口语训练网页。产品通过情景表达生成、标准读音、意群拆分、错句复习和单词复习，帮助用户把“知道想说什么”转化为“真正说得出口”。

## 核心功能

- 30 分钟免登录急救训练
- 口语材料选择、标准发音、调速与循环播放
- 句子意群拆分与跟读练习
- 掌握度自评与错句复习队列
- 单词收藏、认词义与拼写两轮复习
- AI 情景表达助手，支持面试、旅行、职场和日常场景
- AI 结果质量反馈与异常输出校验
- 注册登录、云端学习记录和多端同步

## 技术栈

- Next.js
- TypeScript
- Tailwind CSS
- Prisma
- MySQL
- SiliconFlow API
- Railway

## AI 可靠性设计

- AI 接口仅允许登录用户调用
- 每个用户每日调用次数受限
- 服务端校验字段完整性及中英文混杂问题
- AI 超时、失败或输出异常时使用示例库降级
- 收集“有帮助 / 不太符合我的意思”反馈

## 项目说明

本仓库用于个人作品集展示、招聘评估和技术交流。仓库中的账号、数据库连接信息及 API 密钥均通过环境变量管理，不包含在公开代码中。

## Copyright and Usage

Copyright (c) 2026 Lulu3892. All rights reserved.

This repository is provided solely for portfolio review, recruitment evaluation, and personal learning reference. Without prior written permission from the copyright owner, commercial use, redistribution, republication, modification for redistribution, and substantial reuse of the source code or product design are prohibited.

未经版权所有者书面许可，禁止将本仓库的源代码、产品设计或主要功能用于商业用途、重新发布、分发、出售或作为其他项目的实质性复制内容。

Viewing this public repository does not grant a license to use, copy, modify, distribute, sublicense, or sell any part of the project.
