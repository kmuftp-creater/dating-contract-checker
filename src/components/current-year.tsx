'use client';

import { useSyncExternalStore } from 'react';

// 固定用台北時區：伺服器與使用者各用各的當地時間，會在元旦凌晨差一年。
const taipeiYear = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Taipei', year: 'numeric' });
// 時鐘透過 useSyncExternalStore 讀取，這是 React 讀「外部會變的值」的正規做法（渲染時直接呼叫 Date.now() 會被純度規則擋下）。
// 不需要訂閱：頁面開著時跨年，下一次重新產生畫面就會拿到新的年份。
const subscribe = () => () => {};
const yearNow = () => taipeiYear.format(Date.now());

/**
 * 目前的西元年，給頁尾的版權年份用。
 *
 * 年份一定要在這個元件裡、畫面產生的當下取。不要存成模組層常數：模組層的程式在伺服器
 * 只在啟動時執行一次（預先產生的頁面是建置時），跨年後會停在舊的年份；瀏覽器那邊又會
 * 自己再算一次，兩邊不一致時 React 會報錯（2026-12-30 上線後用調過的時鐘驗收才發現）。
 *
 * 兩段式：
 * 1. 伺服器產生頁面時，輸出當時的年份。
 * 2. 瀏覽器接手之後，用瀏覽器自己的時鐘重新填一次。這樣就算拿到的是舊的 HTML
 *    （預先產生的頁面、被快取的頁面），使用者看到的也是今年。
 *
 * 第 2 步靠換 key 讓 React 重建這個 span；接手當下兩邊的字不同是預期內的，
 * 所以加 suppressHydrationWarning，不讓它被當成錯誤。
 */
export function CurrentYear() {
  const year = useSyncExternalStore(subscribe, yearNow, yearNow);
  // 伺服器產生時、以及瀏覽器剛接手的那一次是 false，之後是 true。
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  return (
    <span key={inBrowser ? 'browser' : 'server'} suppressHydrationWarning>
      {year}
    </span>
  );
}
