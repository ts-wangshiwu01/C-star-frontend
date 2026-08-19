<script setup lang="ts">
// 安静的页脚。记录公开且不可变（ADR-0003）—— 一句话提醒这份社会分量。
</script>

<template>
  <footer class="footer">
    <div class="footer__inner">
      <span>每一朵红花都公开可见，且永久留存。具体一点，善意一点。</span>
      <span class="footer__meta cstar-mono">C-Star · v0.1</span>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  border-top: 3px solid var(--cstar-ink);
  background: transparent;
}
.footer__inner {
  max-width: var(--cstar-wide-width);
  margin-inline: auto;
  padding: var(--cstar-space-4) var(--cstar-space-6);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cstar-space-4);
  font-family: var(--cstar-font-mono);
  font-size: var(--cstar-fs-caption);
  letter-spacing: 0.04em;
  color: var(--cstar-muted);
}
@media (max-width: 540px) {
  .footer__inner {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
