export const MODEL_OPTIONS = {
  puter: [
    {
      name: "gemini-2-flash-exp",
      displayName: "Gemini 2.5 Flash",
      description: "For general chat",
    },
    {
      name: "claude-sonnet-4",
      displayName: "Claude 3.5 Sonnet",
      description: "For complex reasoning",
    },
    {
      name: "deepseek-chat",
      displayName: "DeepSeek V3",
      description: "For code generation",
    },
    {
      name: "gemini-2-flash-thinking",
      displayName: "Gemini with reasoning",
      description: "For fast responses",
    },
  ],
};

export const getLanguageModelProviders = async () => {
  return [
    {
      id: "puter",
      name: "Puter.ai",
      type: "cloud",
    },
  ];
};

export const getLanguageModels = async ({
  providerId,
}: {
  providerId: string;
}) => {
  if (providerId === "puter") {
    return MODEL_OPTIONS.puter.map((model) => ({
      ...model,
      apiName: model.name,
      type: "cloud",
    }));
  }
  return [];
};

export const getLanguageModelsByProviders = async () => {
  return {
    puter: await getLanguageModels({ providerId: "puter" }),
  };
};

export const isCustomProvider = ({ _providerId }: { providerId: string }) => {
  return false;
};

export const CUSTOM_PROVIDER_PREFIX = "custom::";
