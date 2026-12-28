'use strict';
const $ = s => document.querySelector(s);
const store = { get(k) { try { return JSON.parse(localStorage.getItem('niebla.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('niebla.' + k, JSON.stringify(v)); } catch { } } };
