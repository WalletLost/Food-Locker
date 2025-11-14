// 外卖取餐柜号码统计工具
document.addEventListener('DOMContentLoaded', function() {
  // 常量定义
  const LOCKER_COUNT = 84; // 总格子数
  const ROWS = 7; // 行数
  const COLS = 12; // 列数
  const STORAGE_KEY = 'foodLockerData'; // localStorage存储键名
  const HISTORY_KEY = 'foodLockerHistory'; // localStorage历史记录键名
  
  // DOM元素
  const lockerGrid = document.getElementById('lockerGrid');
  const resetBtn = document.getElementById('resetBtn');
  const undoBtn = document.getElementById('undoBtn');
  const exportBtn = document.getElementById('exportBtn');
  const totalUsesEl = document.getElementById('totalUses');
  const mostUsedEl = document.getElementById('mostUsed');
  
  // 数据存储
  let lockerData = [];
  let historyStack = []; // 历史记录栈，用于撤回功能
  
  // 初始化
  function init() {
    // 从localStorage加载数据
    loadData();
    
    // 生成取餐柜矩阵
    generateLockerGrid();
    
    // 更新统计信息
    updateStats();
    
    // 绑定事件
    bindEvents();
  }
  
  // 从localStorage加载数据
  function loadData() {
    const savedData = localStorage.getItem(STORAGE_KEY);
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    
    if (savedData) {
      lockerData = JSON.parse(savedData);
    } else {
      // 初始化数据
      lockerData = Array(LOCKER_COUNT).fill(0);
    }
    
    // 加载历史记录
    if (savedHistory) {
      historyStack = JSON.parse(savedHistory);
    } else {
      historyStack = [];
      // 保存初始状态到历史记录
      saveHistory();
    }
    
    // 更新撤回按钮状态
    updateUndoButtonState();
  }
  
  // 保存历史记录到localStorage
  function saveHistory() {
    // 保存当前状态的深拷贝
    historyStack.push(JSON.parse(JSON.stringify(lockerData)));
    // 限制历史记录长度，防止内存占用过大
    if (historyStack.length > 50) {
      historyStack.shift(); // 移除最旧的记录
    }
    localStorage.setItem(HISTORY_KEY, JSON.stringify(historyStack));
    // 更新撤回按钮状态
    updateUndoButtonState();
  }
  
  // 更新撤回按钮状态
  function updateUndoButtonState() {
    // 只有当历史记录中至少有两个状态时，才可以撤回
    // (一个初始状态 + 至少一个操作)
    undoBtn.disabled = historyStack.length <= 1;
  }
  
  // 保存数据到localStorage
  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lockerData));
  }
  
  // 生成取餐柜矩阵
  function generateLockerGrid() {
    lockerGrid.innerHTML = '';
    
    // 根据参考图片，编号排列方式为：
    // 第1行: 1, 8, 15, 22, 29, 36, 43, 50, 57, 64, 71, 78
    // 第2行: 2, 9, 16, 23, 30, 37, 44, 51, 58, 65, 72, 79
    // ...以此类推，每行递增7
    
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        // 计算编号：row是行索引(0-6)，col是列索引(0-11)
        // 编号 = row + 1 + col * 7
        const number = row + 1 + col * ROWS;
        const index = number - 1; // 数组索引从0开始
        const count = lockerData[index];
        
        const cell = document.createElement('div');
        cell.className = 'locker-cell';
        cell.dataset.index = index;
        cell.dataset.number = number;
        
        // 设置颜色
        cell.style.backgroundColor = getColorByCount(count);
        
        // 添加编号和次数
        cell.innerHTML = `
          <span class="locker-number">${number}</span>
          <span class="locker-count">${count}</span>
        `;
        
        lockerGrid.appendChild(cell);
      }
    }
  }
  
  // 根据使用次数获取颜色
  function getColorByCount(count) {
    // 颜色梯度：0-5次，超过5次使用最深色
    const step = Math.min(count, 5);
    return `var(--color-step-${step})`;
  }
  
  // 更新统计信息
  function updateStats() {
    // 计算总使用次数
    const totalUses = lockerData.reduce((sum, count) => sum + count, 0);
    totalUsesEl.textContent = totalUses;
    
    // 找出使用次数最多的格子
    let maxCount = 0;
    let maxIndex = -1;
    
    lockerData.forEach((count, index) => {
      if (count > maxCount) {
        maxCount = count;
        maxIndex = index;
      }
    });
    
    if (maxIndex !== -1) {
      const number = maxIndex + 1;
      mostUsedEl.textContent = `${number}号 (${maxCount}次)`;
    } else {
      mostUsedEl.textContent = '-';
    }
  }
  
  // 绑定事件
  function bindEvents() {
    // 格子点击事件
    lockerGrid.addEventListener('click', function(e) {
      const cell = e.target.closest('.locker-cell');
      if (!cell) return;
      
      const index = parseInt(cell.dataset.index);
      const number = parseInt(cell.dataset.number);
      
      // 在修改前保存当前状态到历史记录
      saveHistory();
      
      // 增加使用次数
      lockerData[index]++;
      
      // 更新格子显示
      cell.style.backgroundColor = getColorByCount(lockerData[index]);
      cell.querySelector('.locker-count').textContent = lockerData[index];
      
      // 添加点击动画
      cell.classList.add('clicked');
      setTimeout(() => {
        cell.classList.remove('clicked');
      }, 600);
      
      // 保存数据
      saveData();
      
      // 更新统计信息
      updateStats();
    });
    
    // 撤回按钮事件
    undoBtn.addEventListener('click', function() {
      if (historyStack.length <= 1) {
        // 没有可撤回的操作
        return;
      }
      
      // 移除当前状态
      historyStack.pop();
      
      // 恢复到上一个状态
      lockerData = JSON.parse(JSON.stringify(historyStack[historyStack.length - 1]));
      
      // 保存数据
      saveData();
      
      // 更新历史记录
      localStorage.setItem(HISTORY_KEY, JSON.stringify(historyStack));
      
      // 重新生成矩阵
      generateLockerGrid();
      
      // 更新统计信息
      updateStats();
      
      // 更新撤回按钮状态
      updateUndoButtonState();
    });
    
    // 重置按钮事件
    resetBtn.addEventListener('click', function() {
      if (confirm('确定要重置所有数据吗？此操作不可撤销。')) {
        // 保存当前状态到历史记录（作为最后可恢复的状态）
        saveHistory();
        
        // 重置数据
        lockerData = Array(LOCKER_COUNT).fill(0);
        
        // 保存数据
        saveData();
        
        // 清空历史记录，只保留初始状态
        historyStack = [JSON.parse(JSON.stringify(lockerData))];
        localStorage.setItem(HISTORY_KEY, JSON.stringify(historyStack));
        
        // 重新生成矩阵
        generateLockerGrid();
        
        // 更新统计信息
        updateStats();
        
        // 更新撤回按钮状态
        updateUndoButtonState();
        
        alert('数据已重置！');
      }
    });
    
    // 导出按钮事件
    exportBtn.addEventListener('click', function() {
      // 创建导出数据对象
      const exportData = {
        timestamp: new Date().toLocaleString(),
        totalUses: lockerData.reduce((sum, count) => sum + count, 0),
        lockerData: lockerData.map((count, index) => ({
          number: index + 1,
          count: count
        }))
      };
      
      // 转换为JSON字符串
      const jsonString = JSON.stringify(exportData, null, 2);
      
      // 创建Blob对象
      const blob = new Blob([jsonString], { type: 'application/json' });
      
      // 创建下载链接
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      // 设置文件名
      const date = new Date().toISOString().slice(0, 10);
      a.download = `取餐柜统计数据_${date}.json`;
      
      // 触发下载
      document.body.appendChild(a);
      a.click();
      
      // 清理
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 0);
    });
  }
  
  // 初始化应用
  init();
});
