<script setup>
import Form from './Form.vue';
import FormItem from './FormItem.vue';
import Input from '../Input/Input.vue';
import Button from '../Button/Button.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const onFormFinish = (values) => {
  console.log('表单提交:', values);
  alert('表单提交成功！\n' + JSON.stringify(values, null, 2));
};

const formBasicCode = `<template>
  <Form @finish="onFinish" layout="vertical">
    <FormItem label="用户名" name="username" required>
      <Input placeholder="请输入用户名" />
    </FormItem>
    <FormItem label="密码" name="password" required>
      <Input type="password" placeholder="请输入密码" />
    </FormItem>
    <FormItem>
      <Button type="submit" variant="primary">提交</Button>
    </FormItem>
  </Form>
</template>`;

const formLayoutCode = `<template>
  <Form layout="horizontal" :label-width="80">
    <FormItem label="用户名" name="username">
      <Input />
    </FormItem>
    <FormItem label="邮箱" name="email">
      <Input />
    </FormItem>
  </Form>
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Form 表单
    </h5>
    
    <!-- 基础表单 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法（垂直布局）</p>
      <div class="max-w-sm p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Form @finish="onFormFinish" layout="vertical">
          <FormItem label="用户名" name="username" required>
            <Input placeholder="请输入用户名" />
          </FormItem>
          <FormItem label="邮箱" name="email" :rules="[{ required: true, message: '请输入邮箱' }, { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '邮箱格式不正确' }]">
            <Input placeholder="请输入邮箱" />
          </FormItem>
          <FormItem label="密码" name="password" required>
            <Input type="password" placeholder="请输入密码" />
          </FormItem>
          <FormItem>
            <Button type="submit" variant="primary">提交</Button>
          </FormItem>
        </Form>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ formBasicCode }}</code></pre>
        <button 
          @click="copyCode(formBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 水平布局 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">水平布局</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Form layout="horizontal" :label-width="80">
          <FormItem label="用户名" name="username2">
            <Input placeholder="请输入" />
          </FormItem>
          <FormItem label="邮箱" name="email2">
            <Input placeholder="请输入" />
          </FormItem>
        </Form>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ formLayoutCode }}</code></pre>
        <button 
          @click="copyCode(formLayoutCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
