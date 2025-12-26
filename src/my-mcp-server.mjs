import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { mime, z } from "zod";

// 数据库
const database = {
    users: {
        '001': { id: '001', name: '张三', email: 'zhangsan@example.com', role: 'admin' },
        '002': { id: '002', name: '李四', email: 'lisi@example.com', role: 'user' },
        '003': { id: '003', name: '王五', email: 'wangwu@example.com', role: 'user' },
    }
};

const server = new McpServer({
    name: 'my-mcp-server',
    version: '1.0.0',
});

// 注册工具: 查询用户信息
server.registerTool('query_user', {
    description: '查询数据库中的用户信息。输入用户 ID，返回该用户的详细信息（姓名、邮箱、角色）。',
    inputSchema: {
        userId: z.string().describe('用户 ID'),
    },
}, async ({ userId }) => {
    const user = database.users[userId];

    if (!user) {
        return {
            content: [
                {
                    type: 'text',
                    text: `未找到用户，ID: ${userId}`,
                }
            ]
        }
    }
    return {
        content: [
            {
                type: 'text',
                text: `用户信息 - ID: ${user.id}, 姓名: ${user.name}, 邮箱: ${user.email}, 角色: ${user.role}`,
            }
        ]
    }
});

server.registerResource('使用指南', 'docs://guide', {
    description: 'MCP Server 使用文档',
    mimeType: 'text/plain',
}, async () => {
    return {
        contents: [
            {
                uri: 'docs://guide',
                mimeType: 'text/plain',
                text: `MCP Server 使用指南

功能：提供用户查询等工具。

使用：在 Cursor 等 MCPClient 中通过自然语言对话，Cursor 会自动调用相应工具。`,
                
            }
        ]
    }
})

const transport = new StdioServerTransport();

await server.connect(transport);