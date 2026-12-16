export async function ai(prompt: string): Promise<string> {
  const schema: JSONSchemaObject = {
    type: "object",
    description: "根据要求（优化/翻译）语句结果",
    properties: {
      result: {
        type: "string",
        description: "修改后的句子",
      },
    },
  };

  if (!Assistant.isAvailable) {
    return "请先配置 AI 助手";
  }

  const summary: any = await Assistant.requestStructuredData(prompt, schema, {
    provider: "gemini",
    // modelId: ""
  });

  return summary.result;
}
