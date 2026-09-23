/**
 * 首次安装时的默认应用列表。
 * 这些应用随插件一起发布，作为初始数据写入 IndexedDB。
 * 用户可自由编辑/删除；删除后不再还原（无恢复机制）。
 *
 * icon 字段使用 'builtin:<key>' 令牌，由 resolveAppIcon 解析为打包资源 URL。
 * 与搜索引擎模块 (useSearchEngine.js) 保持同一模式。
 *
 * 图标来自 docs/icons/，由用户挑选并维护。
 */

import githubIcon from '../../assets/icon/apps/github.svg';
import stackoverflowIcon from '../../assets/icon/apps/stackoverflow.svg';
import codepenIcon from '../../assets/icon/apps/codepen.svg';
import chatgptIcon from '../../assets/icon/apps/chatgpt.svg';
import deepseekIcon from '../../assets/icon/apps/deepseek.svg';
import zhihuIcon from '../../assets/icon/apps/zhihu.svg';
import juejinIcon from '../../assets/icon/apps/juejin.svg';
import bilibiliIcon from '../../assets/icon/apps/bilibili.svg';
import douyinIcon from '../../assets/icon/apps/douyin.svg';
import xIcon from '../../assets/icon/apps/x.svg';
import doubaoIcon from '../../assets/icon/apps/doubao.svg';
import notionIcon from '../../assets/icon/apps/notion.svg';
import figmaIcon from '../../assets/icon/apps/figma.svg';
import youtubeIcon from '../../assets/icon/apps/youtube.svg';
import gmailIcon from '../../assets/icon/apps/gmail.svg';
import csdnIcon from '../../assets/icon/apps/csdn.svg';

// 内置图标令牌 → 打包资源映射
export const BUILTIN_APP_ICONS = {
  github: githubIcon,
  stackoverflow: stackoverflowIcon,
  codepen: codepenIcon,
  chatgpt: chatgptIcon,
  deepseek: deepseekIcon,
  zhihu: zhihuIcon,
  juejin: juejinIcon,
  bilibili: bilibiliIcon,
  douyin: douyinIcon,
  x: xIcon,
  doubao: doubaoIcon,
  notion: notionIcon,
  figma: figmaIcon,
  youtube: youtubeIcon,
  gmail: gmailIcon,
  csdn: csdnIcon,
};

/**
 * 解析应用图标：'builtin:<key>' 令牌解析为打包资源，其他（dataURL / URL）原样返回
 * @param {string} icon
 * @returns {string}
 */
export const resolveAppIcon = (icon) => {
  if (icon?.startsWith('builtin:')) {
    return BUILTIN_APP_ICONS[icon.slice('builtin:'.length)] || '';
  }
  return icon || '';
};

export const defaultApps = [
  { id: 'github', name: 'GitHub', url: 'https://github.com', icon: 'builtin:github', builtin: true },
  { id: 'stackoverflow', name: 'Stack Overflow', url: 'https://stackoverflow.com', icon: 'builtin:stackoverflow', builtin: true },
  { id: 'codepen', name: 'CodePen', url: 'https://codepen.io', icon: 'builtin:codepen', builtin: true },
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chat.openai.com', icon: 'builtin:chatgpt', builtin: true },
  { id: 'deepseek', name: 'DeepSeek', url: 'https://chat.deepseek.com', icon: 'builtin:deepseek', builtin: true },
  { id: 'doubao', name: '豆包', url: 'https://www.doubao.com', icon: 'builtin:doubao', builtin: true },
  { id: 'douyin', name: '抖音', url: 'https://www.douyin.com', icon: 'builtin:douyin', builtin: true },
  { id: 'x', name: 'X', url: 'https://x.com', icon: 'builtin:x', builtin: true },
  { id: 'zhihu', name: '知乎', url: 'https://www.zhihu.com', icon: 'builtin:zhihu', builtin: true },
  { id: 'juejin', name: '掘金', url: 'https://juejin.cn', icon: 'builtin:juejin', builtin: true },
  { id: 'bilibili', name: 'Bilibili', url: 'https://www.bilibili.com', icon: 'builtin:bilibili', builtin: true },
  { id: 'csdn', name: 'CSDN', url: 'https://www.csdn.net', icon: 'builtin:csdn', builtin: true },
  { id: 'notion', name: 'Notion', url: 'https://www.notion.so', icon: 'builtin:notion', builtin: true },
  { id: 'figma', name: 'Figma', url: 'https://www.figma.com', icon: 'builtin:figma', builtin: true },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com', icon: 'builtin:youtube', builtin: true },
  { id: 'gmail', name: 'Gmail', url: 'https://mail.google.com', icon: 'builtin:gmail', builtin: true },
];