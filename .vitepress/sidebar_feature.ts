import type { DefaultTheme } from "vitepress";
export const sidebar_feature: DefaultTheme.SidebarItem[] = [
  {
    text: '月刊《Feature》',
    link: '/feature/_index',
    items: [
      { text: '绝赞征稿中！', link: '/feature/_index' },
      { text: '香草奖2025', link: '/feature/tva/tva2025'}
    ]
  },
  {
    text: '最新',
    items: [
      {
        text: '🌟2026.12',
        link: '/feature/index/202612'
      }
    ]
  },
  {
    text: '往期',
    items: [
      {
        text: '2026.11',
        link: '/feature/index/202611'
      },
      {
        text: '2026.10',
        link: '/feature/index/202610'
      }
    ]
  },
  {
    text: '更早',
    collapsed: true,
    items: [
      {
        text: '2026.09',
        link: '/feature/index/202609'
      },
      {
        text: '2026.08',
        link: '/feature/index/202608'
      },
      {
        text: '2026.07',
        link: '/feature/index/202607'
      },
      {
        text: '2026.06',
        link: '/feature/index/202606'
      },
      {
        text: '2026.05',
        link: '/feature/index/202605'
      },
      {
        text: '2026.04',
        link: '/feature/index/202604'
      },
      {
        text: '2026.03',
        link: '/feature/index/202603'
      },
      {
        text: '2026.02',
        link: '/feature/index/202602'
      },
      {
        text: '2026.01',
        link: '/feature/index/202601'
      }
    ]
  },
  {
    text: 'Feature 2025',
    collapsed: true,
    items: [
      {
        text: '2025.12',
        link: '/feature/index/202512'
      },
      {
        text: '2025.11',
        link: '/feature/index/202511'
      },
      {
        text: '2025.10',
        link: '/feature/index/202510'
      },
      {
        text: '2025.9',
        link: '/feature/index/202509'
      },
      {
        text: '2025.8',
        link: '/feature/index/202508'
      },
      {
        text: '2025.7',
        link: '/feature/index/202507'
      },
      {
        text: '2025.6',
        link: '/feature/index/202506'
      },
      {
        text: '2025.5',
        link: '/feature/index/202505'
      },
      {
        text: '2025.4',
        link: '/feature/index/202504'
      },
    ]
  },
  {
    items: [
      { text: '月刊条款', link: '/feature/_条款' },
      { text: '格式指导', link: '/feature/_格式指导' },
      { text: '返回主站', link: '/index/绪论' }
    ]
  },
];
