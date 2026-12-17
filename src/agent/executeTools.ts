import { tools } from "./tools/index.ts";

// 用 tools 对象的属性名，自动定义出哪些工具名是合法的。
// 假设 tools 里只有两个属性，分别叫 readFile 和 writeFile，那么这句就相当于：
// export type ToolName = "readFile" | "writeFile";
// typeof tools：取得 tools 这个对象的类型。
// keyof：从这个类型里取出所有属性名，用 | 连接起来。
// export type ToolName = ...：给结果起名叫 ToolName，并导出供其他文件使用。
export type ToolName = keyof typeof tools;

export const executeTool = async (name: string, args: any) => {
    // 根据 name 的值，从 tools 里取出对应的工具，存到变量 tool 中。 这里只是取出工具，还没有执行它。
    // 假设 name 的值是 "readFile"，那么 tools[name] 就相当于 tools["readFile"]，也就是 tools.readFile。
    // 注意，as 不会在运行时检查这个名字。如果 name 拼错了，对象上没有对应的属性，取到的 tool 仍然是 undefined。
    const tool = tools[name as ToolName];
    if (!tool) {
        return "Unknown tool, this tool does not exist";
    }
    const execute = tool.execute;

    if (!execute) {
        return "Tool does not have an execute function";
    }
    // AI SDK 定义的调用方式就是 execute(input, options)：
    // args 是第一个参数，告诉工具要做什么。
    // { toolCallId: "", messages: [] } 整个对象是第二个参数，告诉工具这次调用的背景。toolCallId 和 messages 是对象里的两个属性，不是两个独立参数。
    // 那为什么写工具时，函数可能只写了一个参数？ 因为 TypeScript 允许回调忽略自己用不到的参数。就像 forEach 会传入元素、下标和数组，但你可以只写 items.forEach(item => ...)。这不代表调用任意函数时都能随便多传参数。
    const result = await execute(args, {
        toolCallId: "",
        messages: [],
        context: {}
    });
    return String(result);
}