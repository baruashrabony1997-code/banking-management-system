
let accounts = JSON.parse(
    localStorage.getItem("bankAccounts")
) || [];

let transactions = JSON.parse(
    localStorage.getItem("bankTransactions")
) || [];

const money = value =>
    "৳" + Number(value).toLocaleString("en-BD", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

function saveData() {
    localStorage.setItem(
        "bankAccounts",
        JSON.stringify(accounts)
    );

    localStorage.setItem(
        "bankTransactions",
        JSON.stringify(transactions)
    );
}


document.querySelectorAll(".nav-btn").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".nav-btn").forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

        document.querySelectorAll(".page").forEach(page =>
            page.classList.add("hidden")
        );

        const page = button.dataset.page;

        document.getElementById(page).classList.remove("hidden");

        document.getElementById("pageTitle").textContent =
            button.textContent;

        renderAll();
    });
});


document.getElementById("accountForm")
.addEventListener("submit", function(e) {

    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const deposit = Number(
        document.getElementById("initialDeposit").value
    );

    if (!name || !email || !phone ||
        !Number.isFinite(deposit) || deposit < 0) {
        alert("Please enter valid information!");
        return;
    }

    const account = {
        id: "BK" + Date.now() + Math.floor(Math.random() * 1000),
        name,
        email,
        phone,
        balance: deposit,
        createdAt: new Date().toLocaleString()
    };

    accounts.push(account);

    if (deposit > 0) {
        addTransaction(account.id, "Deposit", deposit);
    }

    saveData();

    this.reset();

    renderAll();

    alert("Account Created Successfully!\nAccount No: " + account.id);
});


function addTransaction(accountId, type, amount, receiver = "") {

    const transaction = {
        id: "TXN" + Date.now() + Math.floor(Math.random() * 1000),
        accountId,
        type,
        amount,
        receiver,
        date: new Date().toLocaleString()
    };

    transactions.unshift(transaction);
}


document.getElementById("transactionType")
.addEventListener("change", function() {

    const receiver = document.getElementById("receiverAccount");

    if (this.value === "Transfer") {
        receiver.classList.remove("hidden");
        receiver.required = true;
    } else {
        receiver.classList.add("hidden");
        receiver.required = false;
        receiver.value = "";
    }
});

document.getElementById("transactionForm")
.addEventListener("submit", function(e) {

    e.preventDefault();

    const type = document.getElementById("transactionType").value;

    const accountId = document.getElementById(
        "transactionAccount"
    ).value.trim();

    const amount = Number(
        document.getElementById("amount").value
    );

    const sender = accounts.find(a => a.id === accountId);

    if (!sender) {
        alert("Account Not Found!");
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Enter a valid amount!");
        return;
    }

    if (type === "Deposit") {

        sender.balance += amount;

        addTransaction(sender.id, "Deposit", amount);

    }

    else if (type === "Withdraw") {

        if (sender.balance < amount) {
            alert("Insufficient Balance!");
            return;
        }

        sender.balance -= amount;

        addTransaction(sender.id, "Withdraw", amount);

    }

    else if (type === "Transfer") {

        const receiverId = document.getElementById(
            "receiverAccount"
        ).value.trim();

        const receiver = accounts.find(
            a => a.id === receiverId
        );

        if (!receiver) {
            alert("Receiver Account Not Found!");
            return;
        }

        if (sender.id === receiver.id) {
            alert("Cannot transfer to the same account!");
            return;
        }

        if (sender.balance < amount) {
            alert("Insufficient Balance!");
            return;
        }

        sender.balance -= amount;
        receiver.balance += amount;

        addTransaction(
            sender.id,
            "Transfer Out",
            amount,
            receiver.id
        );

        addTransaction(
            receiver.id,
            "Transfer In",
            amount,
            sender.id
        );
    }

    saveData();

    this.reset();

    document.getElementById(
        "receiverAccount"
    ).classList.add("hidden");

    document.getElementById(
        "receiverAccount"
    ).required = false;

    renderAll();

    alert(type + " Successful!");
});


function renderAccounts(data = accounts) {

    const list = document.getElementById("accountList");

    list.innerHTML = "";

    if (data.length === 0) {
        list.innerHTML =
            "<tr><td colspan='6'>No accounts found</td></tr>";
        return;
    }

    data.forEach(account => {

        const row = document.createElement("tr");

        const values = [
            account.id,
            account.name,
            account.email,
            account.phone,
            money(account.balance)
        ];

        values.forEach(value => {
            const td = document.createElement("td");
            td.textContent = value;
            row.appendChild(td);
        });

        const action = document.createElement("td");

        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.className = "action-btn delete-btn";

        deleteBtn.addEventListener("click", () => {
            deleteAccount(account.id);
        });

        action.appendChild(deleteBtn);
        row.appendChild(action);

        list.appendChild(row);
    });
}


function deleteAccount(id) {

    const account = accounts.find(a => a.id === id);

    if (!account) return;

    if (account.balance !== 0) {
        alert("Account must have zero balance before closing!");
        return;
    }

    if (!confirm("Are you sure you want to close this account?")) {
        return;
    }

    accounts = accounts.filter(a => a.id !== id);

    saveData();
    renderAll();

    alert("Account Closed Successfully!");
}


document.getElementById("accountSearch")
.addEventListener("input", function() {

    const keyword = this.value.toLowerCase();

    const filtered = accounts.filter(account =>
        account.name.toLowerCase().includes(keyword) ||
        account.id.toLowerCase().includes(keyword) ||
        account.email.toLowerCase().includes(keyword)
    );

    renderAccounts(filtered);
});


function renderTransactions() {

    const list = document.getElementById("transactionList");

    list.innerHTML = "";

    if (transactions.length === 0) {
        list.innerHTML =
            "<tr><td colspan='5'>No transactions yet</td></tr>";
        return;
    }

    transactions.forEach(txn => {

        const row = document.createElement("tr");

        [
            txn.id,
            txn.accountId,
            txn.type,
            money(txn.amount),
            txn.date
        ].forEach(value => {

            const td = document.createElement("td");
            td.textContent = value;
            row.appendChild(td);

        });

        list.appendChild(row);
    });
}

function renderDashboard() {

    const totalBalance = accounts.reduce(
        (sum, account) => sum + account.balance,
        0
    );

    const deposits = transactions
        .filter(t => t.type === "Deposit")
        .reduce((sum, t) => sum + t.amount, 0);

    const withdrawals = transactions
        .filter(t => t.type === "Withdraw")
        .reduce((sum, t) => sum + t.amount, 0);

    document.getElementById("totalAccounts").textContent =
        accounts.length;

    document.getElementById("totalBalance").textContent =
        money(totalBalance);

    document.getElementById("totalDeposits").textContent =
        money(deposits);

    document.getElementById("totalWithdrawals").textContent =
        money(withdrawals);

    const recent = document.getElementById("recentTransactions");

    recent.innerHTML = "";

    if (transactions.length === 0) {
        recent.innerHTML =
            "<tr><td colspan='4'>No recent transactions</td></tr>";
        return;
    }

    transactions.slice(0, 5).forEach(txn => {

        const row = document.createElement("tr");

        [
            txn.accountId,
            txn.type,
            money(txn.amount),
            txn.date
        ].forEach(value => {

            const td = document.createElement("td");
            td.textContent = value;
            row.appendChild(td);

        });

        recent.appendChild(row);
    });
}


function renderAll() {

    renderDashboard();
    renderAccounts();
    renderTransactions();

}

// INITIALIZE

renderAll();