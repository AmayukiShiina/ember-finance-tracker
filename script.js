const itemNames = {
    pistol: '手槍',
    smg: '衝鋒槍',
    rifle: '步槍',
    bullet_pistol: '手槍子彈',
    bullet_smg: '衝鋒槍子彈',
    bullet_rifle: '步槍子彈',
    medkit: '急救包',
    drugs: '毒品',
    food: '吃',
    drink: '喝'
};

function getDefaultInventoryStock() {
    return {
        pistol: 0,
        smg: 0,
        rifle: 0,
        bullet_pistol: 0,
        bullet_smg: 0,
        bullet_rifle: 0,
        medkit: 0,
        drugs: 0,
        food: 0,
        drink: 0
    };
}

let incomeData = JSON.parse(localStorage.getItem('gtaIncomeData')) || [];
let expenseData = JSON.parse(localStorage.getItem('gtaExpenseData')) || [];
let convertData = JSON.parse(localStorage.getItem('gtaConvertData')) || [];
let inventoryTransactions = JSON.parse(localStorage.getItem('gtaInventoryTransactions')) || [];
let inventoryStock = JSON.parse(localStorage.getItem('gtaInventoryStock')) || getDefaultInventoryStock();

// 頁面載入時
document.addEventListener('DOMContentLoaded', function() {
    console.log('GTA RP 黑幫賬本系統已載入');
    renderTables();
    updateSummary();

    document.getElementById('incomeDesc').addEventListener('keypress', handleEnter);
    document.getElementById('incomeAmount').addEventListener('keypress', handleEnter);
    document.getElementById('expenseDesc').addEventListener('keypress', handleEnter);
    document.getElementById('expenseQty').addEventListener('keypress', handleEnter);
    document.getElementById('expenseAmount').addEventListener('keypress', handleEnter);
});

function handleEnter(e) {
    if (e.key === 'Enter') {
        if (e.target.id.includes('income')) {
            addIncome();
        } else if (e.target.id.includes('expense')) {
            addExpense();
        }
    }
}

function saveStorage() {
    localStorage.setItem('gtaIncomeData', JSON.stringify(incomeData));
    localStorage.setItem('gtaExpenseData', JSON.stringify(expenseData));
    localStorage.setItem('gtaConvertData', JSON.stringify(convertData));
    localStorage.setItem('gtaInventoryTransactions', JSON.stringify(inventoryTransactions));
    localStorage.setItem('gtaInventoryStock', JSON.stringify(inventoryStock));
}

// 新增收入
function addIncome() {
    const person = document.getElementById('incomePerson').value;
    const desc = document.getElementById('incomeDesc').value.trim();
    const amount = parseFloat(document.getElementById('incomeAmount').value);
    const type = document.getElementById('incomeType').value;

    if (!person || !desc || !amount || amount <= 0) {
        alert('請輸入有效的名字、項目名稱和金額');
        return;
    }

    incomeData.push({
        id: Date.now(),
        person,
        description: desc,
        amount,
        type,
        date: new Date().toLocaleString('zh-TW')
    });

    saveStorage();
    document.getElementById('incomeDesc').value = '';
    document.getElementById('incomeAmount').value = '';
    renderTables();
    updateSummary();
}

// 新增支出
function addExpense() {
    const person = document.getElementById('expensePerson').value;
    const item = document.getElementById('expenseItem').value;
    const descInput = document.getElementById('expenseDesc').value.trim();
    const qty = parseInt(document.getElementById('expenseQty').value, 10);
    const amount = parseFloat(document.getElementById('expenseAmount').value);

    if (!person || !amount || amount <= 0 || !qty || qty <= 0) {
        alert('請輸入有效的名字、數量和金額');
        return;
    }

    if (item === 'other' && !descInput) {
        alert('請輸入支出項目名稱或選擇物資項目');
        return;
    }

    const description = item === 'other' ? descInput : (descInput || itemNames[item]);
    if (item !== 'other') {
        inventoryStock[item] = (inventoryStock[item] || 0) + qty;
    }

    expenseData.push({
        id: Date.now(),
        person,
        description,
        amount,
        item,
        quantity: qty,
        date: new Date().toLocaleString('zh-TW')
    });

    saveStorage();
    document.getElementById('expenseDesc').value = '';
    document.getElementById('expenseQty').value = '1';
    document.getElementById('expenseAmount').value = '';
    renderTables();
    updateSummary();
}

// 手動轉換黑錢
function convertBlackToWhite() {
    const amount = parseFloat(document.getElementById('convertBlackAmount').value);
    if (!amount || amount <= 0) {
        alert('請輸入有效的黑錢金額');
        return;
    }

    const totalBlackIncome = incomeData
        .filter(item => item.type === 'black')
        .reduce((sum, item) => sum + item.amount, 0);

    const convertedBlackTotal = convertData.reduce((sum, item) => sum + item.blackAmount, 0);
    const remainingBlackAmount = totalBlackIncome - convertedBlackTotal;

    if (amount > remainingBlackAmount) {
        alert('轉換金額超出剩餘黑錢。');
        return;
    }

    const whiteAmount = parseFloat((amount * 0.75).toFixed(2));
    convertData.push({
        id: Date.now(),
        date: new Date().toLocaleString('zh-TW'),
        blackAmount: amount,
        whiteAmount
    });

    saveStorage();
    document.getElementById('convertBlackAmount').value = '';
    renderTables();
    updateSummary();
}

// 新增物資交易
function addInventoryTransaction() {
    const person = document.getElementById('inventoryPerson').value.trim();
    const item = document.getElementById('inventoryItem').value;
    const qty = parseInt(document.getElementById('inventoryQty').value, 10);
    const action = document.getElementById('inventoryAction').value;

    if (!person || !qty || qty <= 0) {
        alert('請輸入玩家名稱和有效數量');
        return;
    }

    if (action === 'take' && qty > inventoryStock[item]) {
        alert('庫存不足，無法領取這麼多物資。');
        return;
    }

    inventoryStock[item] += action === 'take' ? -qty : qty;
    inventoryTransactions.push({
        id: Date.now(),
        date: new Date().toLocaleString('zh-TW'),
        person,
        item,
        quantity: qty,
        action
    });

    saveStorage();
    document.getElementById('inventoryPerson').value = '';
    document.getElementById('inventoryQty').value = '';
    renderTables();
}

// 刪除收入
function deleteIncome(id) {
    incomeData = incomeData.filter(item => item.id !== id);
    saveStorage();
    renderTables();
    updateSummary();
}

// 刪除支出
function deleteExpense(id) {
    expenseData = expenseData.filter(item => item.id !== id);
    saveStorage();
    renderTables();
    updateSummary();
}

// 刪除轉換紀錄
function deleteConversion(id) {
    convertData = convertData.filter(item => item.id !== id);
    saveStorage();
    renderTables();
    updateSummary();
}

// 渲染所有表格
function renderTables() {
    renderIncomeTable();
    renderExpenseTable();
    renderConversionTable();
    renderInventoryTables();
}

function renderIncomeTable() {
    const incomeList = document.getElementById('incomeList');
    incomeList.innerHTML = '';

    incomeData.forEach(item => {
        const row = document.createElement('tr');
        const typeDisplay = item.type === 'black' ? '🖤 黑錢' : '⚪ 白錢';
        row.innerHTML = `
            <td>${item.description}</td>
            <td>$${item.amount.toLocaleString()}</td>
            <td>${typeDisplay}</td>
            <td>${item.person || ''}</td>
            <td><button class="delete-btn" onclick="deleteIncome(${item.id})">刪除</button></td>
        `;
        incomeList.appendChild(row);
    });
}

function renderExpenseTable() {
    const expenseList = document.getElementById('expenseList');
    expenseList.innerHTML = '';

    expenseData.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.description}</td>
            <td>$${item.amount.toLocaleString()}</td>
            <td>${item.person || ''}</td>
            <td><button class="delete-btn" onclick="deleteExpense(${item.id})">刪除</button></td>
        `;
        expenseList.appendChild(row);
    });
}

function renderConversionTable() {
    const conversionList = document.getElementById('conversionList');
    conversionList.innerHTML = '';

    convertData.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.date}</td>
            <td>$${item.blackAmount.toLocaleString()}</td>
            <td>$${item.whiteAmount.toLocaleString()}</td>
            <td><button class="delete-btn" onclick="deleteConversion(${item.id})">刪除</button></td>
        `;
        conversionList.appendChild(row);
    });
}

function renderInventoryTables() {
    const stockList = document.getElementById('inventoryStockList');
    stockList.innerHTML = '';

    Object.keys(inventoryStock).forEach(key => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${itemNames[key]}</td>
            <td>${inventoryStock[key]}</td>
        `;
        stockList.appendChild(row);
    });

    const historyList = document.getElementById('inventoryHistoryList');
    historyList.innerHTML = '';

    inventoryTransactions.slice().reverse().forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.date}</td>
            <td>${item.person}</td>
            <td>${itemNames[item.item]}</td>
            <td>${item.quantity}</td>
            <td>${item.action === 'take' ? '領取' : '歸還'}</td>
        `;
        historyList.appendChild(row);
    });
}

// 更新統計摘要
function updateSummary() {
    const totalBlackIncome = incomeData
        .filter(item => item.type === 'black')
        .reduce((sum, item) => sum + item.amount, 0);

    const convertedBlack = convertData
        .reduce((sum, item) => sum + item.blackAmount, 0);

    const remainingBlack = Math.max(0, totalBlackIncome - convertedBlack);

    const convertedWhite = convertData
        .reduce((sum, item) => sum + item.whiteAmount, 0);

    const totalWhiteIncome = incomeData
        .filter(item => item.type === 'white')
        .reduce((sum, item) => sum + item.amount, 0);

    const totalWhiteAmount = convertedWhite + totalWhiteIncome;

    const totalExpense = expenseData.reduce((sum, item) => sum + item.amount, 0);
    const remainingWhite = totalWhiteAmount - totalExpense;

    document.getElementById('totalBlackIncome').textContent = `$${totalBlackIncome.toLocaleString()}`;
    document.getElementById('convertedBlack').textContent = `$${convertedBlack.toLocaleString()}`;
    document.getElementById('remainingBlack').textContent = `$${remainingBlack.toLocaleString()}`;
    document.getElementById('convertedWhite').textContent = `$${convertedWhite.toLocaleString()}`;
    document.getElementById('totalWhiteIncome').textContent = `$${totalWhiteIncome.toLocaleString()}`;
    document.getElementById('totalWhiteAmount').textContent = `$${totalWhiteAmount.toLocaleString()}`;
    document.getElementById('totalExpense').textContent = `$${totalExpense.toLocaleString()}`;

    const remainingWhiteElement = document.getElementById('remainingWhite');
    remainingWhiteElement.textContent = `$${remainingWhite.toLocaleString()}`;
    remainingWhiteElement.style.color = remainingWhite < 0 ? '#e74c3c' : '#27ae60';
}

// 匯出數據
function exportData() {
    const totalBlackIncome = incomeData
        .filter(item => item.type === 'black')
        .reduce((sum, item) => sum + item.amount, 0);

    const convertedBlack = convertData
        .reduce((sum, item) => sum + item.blackAmount, 0);

    const convertedWhite = convertData
        .reduce((sum, item) => sum + item.whiteAmount, 0);

    const totalWhiteIncome = incomeData
        .filter(item => item.type === 'white')
        .reduce((sum, item) => sum + item.amount, 0);

    const totalWhiteAmount = convertedWhite + totalWhiteIncome;
    const totalExpense = expenseData.reduce((sum, item) => sum + item.amount, 0);
    const remainingWhite = totalWhiteAmount - totalExpense;

    let exportText = `========== GTA RP 黑幫賬本 匯出報告 ==========
生成時間: ${new Date().toLocaleString('zh-TW')}

【財務摘要】
黑錢收入總額: $${totalBlackIncome.toLocaleString()}
已轉換黑錢: $${convertedBlack.toLocaleString()}
剩餘黑錢: $${Math.max(0, totalBlackIncome - convertedBlack).toLocaleString()}
已轉換白錢: $${convertedWhite.toLocaleString()}
白錢收入總額: $${totalWhiteIncome.toLocaleString()}
白錢總額: $${totalWhiteAmount.toLocaleString()}
白錢支出總額: $${totalExpense.toLocaleString()}
剩餘白錢: $${remainingWhite.toLocaleString()}

【物資庫存】
`;

    Object.keys(inventoryStock).forEach(key => {
        exportText += `${itemNames[key]}: ${inventoryStock[key]}\n`;
    });

    exportText += '\n【物資取/還紀錄】\n';
    inventoryTransactions.slice().reverse().forEach(item => {
        exportText += `${item.date} | ${item.person} | ${itemNames[item.item]} | ${item.quantity} | ${item.action === 'take' ? '領取' : '歸還'}\n`;
    });

    const blob = new Blob([exportText], { type: 'text/plain; charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GTA_RP_賬本_${new Date().getTime()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    alert('數據已匯出！');
}

function clearAllData() {
    const prompts = [
        '確認 1/5：確定要刪除所有數據嗎？此操作無法復原。',
        '確認 2/5：請再次確認，是否真的要刪除所有數據？',
        '確認 3/5：再次確認，刪除後無法還原。',
        '確認 4/5：你確定要清除所有紀錄與庫存嗎？',
        '確認 5/5：最後一次確認，是否要刪除全部數據？'
    ];

    for (let i = 0; i < prompts.length; i++) {
        const confirmed = confirm(prompts[i]);
        if (!confirmed) {
            return;
        }
    }

    incomeData = [];
    expenseData = [];
    convertData = [];
    inventoryTransactions = [];
    inventoryStock = getDefaultInventoryStock();

    saveStorage();
    renderTables();
    updateSummary();
    alert('已刪除所有數據。');
}
