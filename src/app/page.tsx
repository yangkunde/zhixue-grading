import type { Metadata } from 'next';
import Image from 'next/image';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: '扣子编程 - AI 开发伙伴',
  description: '扣子编程，你的 AI 开发伙伴已就位',
};

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground transition-colors duration-300 dark:bg-background dark:text-foreground">
      {/* 主容器 */}
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between px-16 py-32 sm:items-start">
        {/* 头部：Logo 和 产品名称 */}
        <div className="flex items-center gap-3">
          <Image
            src="https://lf-coze-web-cdn.coze.cn/obj/eden-cn/lm-lgvj/ljhwZthlaukjlkulzlp/favicon.svg"
            alt="扣子编程 Logo"
            width={40}
            height={40}
            unoptimized
          />
          <span className="text-xl font-bold tracking-tight text-foreground dark:text-foreground">
            扣子编程
          </span>
        </div>

        {/* 中间内容区：主标题和副标题 */}
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-foreground dark:text-foreground">
            扣子编程，你的 AI 开发伙伴已就位
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted-foreground dark:text-muted-foreground">
            当前是空白入口文件，项目正在开发中，请稍候...
            <br />
            开发完成后界面将自动更新。如未自动更新成功，可以手动点击右上角刷新或重启按钮查看效果。
          </p>
        </div>

        {/* 底部按钮区 */}
        <div className="flex w-full flex-col gap-4 text-base font-medium sm:w-auto sm:flex-row">
          {/* 按钮 1：前往首页 */}
          <Button
            asChild
            variant="default"
            size="lg"
            className="h-12 min-w-[160px] rounded-full px-8"
          >
            <a
              href="https://code.coze.cn/"
              target="_blank"
              rel="noopener noreferrer"
            >
              前往首页
            </a>
          </Button>

          {/* 按钮 2：查看文档 */}
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-12 min-w-[160px] rounded-full px-8"
          >
            <a
              href="https://docs.coze.cn/"
              target="_blank"
              rel="noopener noreferrer"
            >
              查看文档
            </a>
          </Button>
        </div>
      </main>
    </div>
  );
}
