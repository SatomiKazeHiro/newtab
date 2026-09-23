<script setup>
import { File, Folder, FolderOpen, ChevronRight } from '@lucide/vue';
import { ref, computed, watch, provide, inject, getCurrentInstance } from 'vue';

const props = defineProps({
  treeData: { type: Array, default: () => [] },
  defaultExpandedKeys: { type: Array, default: () => [] },
  expandedKeys: { type: Array, default: undefined },
  defaultSelectedKeys: { type: Array, default: () => [] },
  selectedKeys: { type: Array, default: undefined },
  defaultCheckedKeys: { type: Array, default: () => [] },
  checkedKeys: { type: Array, default: undefined },
  checkable: { type: Boolean, default: false },
  showLine: { type: Boolean, default: false },
  showIcon: { type: Boolean, default: true },
  defaultExpandAll: { type: Boolean, default: false },
  multiple: { type: Boolean, default: false },
  className: { type: String, default: '' },
  _level: { type: Number, default: 0 },
  _parentKeys: { type: Array, default: () => [] }
});

const emit = defineEmits([
  'update:expandedKeys', 'expand',
  'update:selectedKeys', 'select',
  'update:checkedKeys', 'check',
  'click', 'doubleClick'
]);

function flattenTree(nodes) {
  const result = [];
  const traverse = (list) => {
    list.forEach(node => {
      result.push(node);
      if (node.children) traverse(node.children);
    });
  };
  traverse(nodes);
  return result;
}

const instance = getCurrentInstance();
const parentTree = instance.parent?.type?.__name === 'Tree';

const treeState = parentTree 
  ? inject('treeState', null)
  : null;

const internalExpandedKeys = ref(props.defaultExpandAll 
  ? flattenTree(props.treeData).map(n => n.key) 
  : props.defaultExpandedKeys
);
const internalSelectedKeys = ref(props.defaultSelectedKeys);
const internalCheckedKeys = ref(props.defaultCheckedKeys);

if (!parentTree) {
  provide('treeState', {
    props,
    emit,
    internalExpandedKeys,
    internalSelectedKeys,
    internalCheckedKeys
  });
}

const state = treeState || {
  props,
  emit,
  internalExpandedKeys,
  internalSelectedKeys,
  internalCheckedKeys
};

const currentExpandedKeys = computed({
  get() { 
    return state.props.expandedKeys !== undefined ? state.props.expandedKeys : state.internalExpandedKeys.value;
  },
  set(val) { 
    state.internalExpandedKeys.value = val;
    state.emit('update:expandedKeys', val);
  }
});

const currentSelectedKeys = computed({
  get() { 
    return state.props.selectedKeys !== undefined ? state.props.selectedKeys : state.internalSelectedKeys.value;
  },
  set(val) {
    state.internalSelectedKeys.value = val;
    state.emit('update:selectedKeys', val);
  }
});

const currentCheckedKeys = computed({
  get() { 
    return state.props.checkedKeys !== undefined ? state.props.checkedKeys : state.internalCheckedKeys.value;
  },
  set(val) {
    state.internalCheckedKeys.value = val;
    state.emit('update:checkedKeys', val);
  }
});

const config = computed(() => ({
  checkable: state.props.checkable ?? false,
  showLine: state.props.showLine ?? false,
  showIcon: state.props.showIcon ?? true,
  multiple: state.props.multiple ?? false
}));

const handleExpand = (node, expanded) => {
  const key = node.key;
  const newKeys = new Set(currentExpandedKeys.value);
  if (expanded) {
    newKeys.add(key);
  } else {
    newKeys.delete(key);
  }
  const keysArray = Array.from(newKeys);
  currentExpandedKeys.value = keysArray;
  state.emit('expand', keysArray, { expanded, node });
};

const handleSelect = (node, selected) => {
  const key = node.key;
  let newKeys;
  if (config.value.multiple) {
    const selectedSet = new Set(currentSelectedKeys.value);
    if (selected) selectedSet.add(key);
    else selectedSet.delete(key);
    newKeys = Array.from(selectedSet);
  } else {
    newKeys = selected ? [key] : [];
  }
  currentSelectedKeys.value = newKeys;
  const selectedNodes = flattenTree(state.props.treeData).filter(n => newKeys.includes(n.key));
  state.emit('select', newKeys, { selected, selectedNodes, node });
  state.emit('click', node);
};

const handleCheck = (node, checked) => {
  const key = node.key;
  const checkedSet = new Set(currentCheckedKeys.value);
  if (checked) checkedSet.add(key);
  else checkedSet.delete(key);
  const newKeys = Array.from(checkedSet);
  currentCheckedKeys.value = newKeys;
  const checkedNodes = flattenTree(state.props.treeData).filter(n => newKeys.includes(n.key));
  state.emit('check', newKeys, { checked, checkedNodes, node });
};

const indentWidth = computed(() => props._level * 16);
</script>

<template>
  <div :class="['overflow-auto', className]">
    <template v-for="node in treeData" :key="node.key">
      <div class="select-none">
        <!-- 节点行 -->
        <div
          :class="[
            'group flex items-center py-1 pr-2 rounded-md transition-colors',
            currentSelectedKeys.includes(node.key) 
              ? 'bg-zinc-100 dark:bg-zinc-800' 
              : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50',
            node.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
          ]"
          :style="{ paddingLeft: (12 + indentWidth) + 'px' }"
          @click="() => !node.disabled && handleSelect(node, !currentSelectedKeys.includes(node.key))"
        >
          <!-- 展开/折叠图标 -->
          <span
            class="shrink-0 w-4 h-4 flex items-center justify-center mr-1"
            @click.stop="() => node.children?.length && handleExpand(node, !currentExpandedKeys.includes(node.key))"
          >
            <template v-if="node.children?.length">
              <ChevronRight
                :size="12"
                class="text-zinc-400 transition-transform"
                :class="currentExpandedKeys.includes(node.key) ? 'rotate-90' : ''"
              />
            </template>
            <span v-else-if="config.showLine" class="w-3 border-t border-zinc-200 dark:border-zinc-700"></span>
            <span v-else class="w-3"></span>
          </span>

          <!-- 复选框 -->
          <span v-if="config.checkable" class="shrink-0 mr-2" @click.stop>
            <input
              type="checkbox"
              :checked="currentCheckedKeys.includes(node.key)"
              :disabled="node.disabled"
              @change="(e) => handleCheck(node, e.target.checked)"
              class="w-3.5 h-3.5 rounded border border-zinc-300 text-zinc-900 focus:ring-0 focus:ring-offset-0 cursor-pointer dark:border-zinc-600 dark:bg-zinc-800 dark:checked:bg-zinc-700 align-text-top"
            />
          </span>

          <!-- 图标 -->
          <span v-if="config.showIcon" class="shrink-0 mr-1.5 text-zinc-400 dark:text-zinc-500">
            <FolderOpen
              v-if="node.children?.length && currentExpandedKeys.includes(node.key)"
              :size="15"
              class="text-[15px] align-middle"
            />
            <Folder :size="15" v-else-if="node.children?.length" class="text-[15px] align-middle" />
            <File :size="15" v-else class="text-[15px] align-middle" />
          </span>

          <!-- 标题 -->
          <span 
            :class="[
              'flex-1 text-sm truncate',
              currentSelectedKeys.includes(node.key) 
                ? 'text-zinc-900 dark:text-zinc-100 font-medium' 
                : 'text-zinc-600 dark:text-zinc-400'
            ]"
          >
            {{ node.title }}
          </span>
        </div>

        <!-- 子节点容器 -->
        <div 
          v-if="node.children?.length && currentExpandedKeys.includes(node.key)" 
          :class="config.showLine ? 'border-l border-zinc-200 dark:border-zinc-700 ml-4' : ''"
        >
          <Tree 
            :tree-data="node.children" 
            :_level="props._level + 1"
            :_parent-keys="[...props._parentKeys, node.key]"
            class-name="" 
          />
        </div>
      </div>
    </template>
  </div>
</template>
