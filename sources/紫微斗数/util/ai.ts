export async function analyse(data: string) {
  const createPalaceSchema = (name: string): JSONSchemaObject => ({
    type: "object",
    description: `${name}宫小流年分析`,
    properties: {
      content: { type: "string", description: `${name}宫小流年总结` },
    },
    required: true,
  });

  const schema: JSONSchemaObject = {
    type: "object",
    description: "紫微斗数命盘分析：分析大、小流年",
    properties: {
      big: {
        type: "object",
        description: "大流年分析",
        properties: {
          content: { type: "string", description: "大流年总结" },
        },
        required: true,
      },
      small: {
        type: "object",
        description: "小流年分析",
        properties: {
          命: createPalaceSchema("命"),
          兄弟: createPalaceSchema("兄弟"),
          夫妻: createPalaceSchema("夫妻"),
          子女: createPalaceSchema("子女"),
          财帛: createPalaceSchema("财帛"),
          疾厄: createPalaceSchema("疾厄"),
          迁移: createPalaceSchema("迁移"),
          仆役: createPalaceSchema("仆役"),
          官禄: createPalaceSchema("官禄"),
          田宅: createPalaceSchema("田宅"),
          福德: createPalaceSchema("福德"),
          父母: createPalaceSchema("父母"),
        },
        required: true,
      },
    },
    required: true,
  };

  const prompt = `
请分析以下紫微斗数命盘的大小流年,若是身宫也就是isBodyPalace为true,要另起一段单独分析身宫
`;

  const content = `
${prompt}
(JSON 格式):
${JSON.stringify(data)}
`;

  // --- Run --- //
  const started = await BackgroundKeeper.keepAlive();

  try {
    return await Assistant.requestStructuredData(content, schema);
  } finally {
    if (started) await BackgroundKeeper.stopKeepAlive();
  }
}
