import { LLM } from "@/types"

const MYAPI_PLATFORM_LINK = "http://localhost:8000/ask"

const MYAPI_DEFAULT: LLM = {
  modelId: "gpt-3.5-turbo" as any, // reuse a generic id to avoid adding new union now
  modelName: "MyAPI Local",
  provider: "myapi",
  hostedId: "myapi-local",
  platformLink: MYAPI_PLATFORM_LINK,
  imageInput: false
}

export const MYAPI_LLM_LIST: LLM[] = [MYAPI_DEFAULT]
