/// <reference types="vite/client" />

declare module '*.vue' {
  import { DefineComponent } from 'vue'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/ban-types
  const component: DefineComponent<{}, {}, any>
  export default component
}

// 环境变量类型声明
interface ImportMetaEnv {
  /** 应用标题 */
  readonly VITE_APP_TITLE: string
  /** API 基础路径 */
  readonly VITE_API_BASE_URL: string
  /** 云开发环境 ID */
  readonly VITE_CLOUD_ENV_ID: string
  /** 是否启用 Mock */
  readonly VITE_ENABLE_MOCK: string
  /** 是否开发环境 */
  readonly DEV: boolean
  /** 是否生产环境 */
  readonly PROD: boolean
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
