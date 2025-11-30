let setId = "";
let editMode = false;
let timeout = null;

document.getElementById("dca-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const searchCoin = document.getElementById("search-coin").value;
    const amount = document.getElementById("amount").value;
    const currency = document.getElementById("currency").value;
    const date = document.getElementById("date").value;
    const price = await getCoinPrice(searchCoin.toLowerCase(), date? date : new Date(), currency);
    const token = localStorage.getItem("accessToken"); 
    
    if(editMode){
        const res = await fetch(`http://localhost:3000/api/dca/${setId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({coin: searchCoin, amountInvested: amount, priceAtBuy: price, currency, date})
        })

        resetForm()
        loadDca(token);
        return;
    }

    const res = await fetch("http://localhost:3000/api/dca", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({coin: searchCoin, amountInvested: amount, priceAtBuy: price, currency, date})
    })

    resetForm()
    loadDca(token);
});

document.getElementById("cancelBtn").addEventListener("click", (e) => {
    e.preventDefault();
    resetForm();
});

document.getElementById("logout").addEventListener("click", async () => {
    try {
        const res = await fetch("http://localhost:3000/api/auth/logout", {
            method: "POST",
            credentials: "include"
        });

        if(res.ok){
            localStorage.removeItem("accessToken");
            window.location.href = "login.html";
            return;
        }
    } catch (error) {
        console.error("Error during logout:", error);
    }
});

document.getElementById("search-coin").addEventListener("input", async (e) => {
    const query = e.target.value.trim();
    if(timeout) clearTimeout(timeout);

    timeout = setTimeout(async () => {
        if(query.length < 2) return;

        const coins = await searchCoin(query);
        updateOptions(coins);
    }, 300);
});

async function searchCoin(query) {
    const url = `https://api.coingecko.com/api/v3/search?query=${query}`;
    const res= await fetch(url);
    const data = await res.json();
    
    return data.coins
}

function updateOptions(coins){
    const coinList = document.getElementById("coin-list");

    coinList.innerHTML = "";

    coins.forEach(c => {
        const option = document.createElement("option");

        option.value = c.id;
        option.label = `${c.name} (${c.symbol.toUpperCase()})`;
        
        coinList.appendChild(option);
    });
}

async function getCoinPrice(coinId, date, currency="usd") {
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    const inputDate = new Date(date).toISOString().split("T")[0];

    if(inputDate === today){
        const url = `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=${currency}`;
        const res = await fetch(url);
        const data = await res.json();
        return data[coinId][currency];
    }

    const [year, month, day] = inputDate.split("-");
    const formattedDate = `${day}-${month}-${year}`;

    const url = `https://api.coingecko.com/api/v3/coins/${coinId}/history?date=${formattedDate}`;
    const res = await fetch(url);
    const data = await res.json();

    return data.market_data.current_price[currency];
}

async function loadDca(token) {
    try {
        const res = await fetch("http://localhost:3000/api/dca", {
            headers: {"Authorization": `Bearer ${token}`}
        });
        
        const data = await res.json();
        displayDca(data.dcaEntries);
    } catch (error) {
        console.error("Error loading DCA entries:", error);
    }
}

async function displayDca(dcaList) {
    const listContainer = document.getElementById("dca-list");
    listContainer.innerHTML = "";

    dcaList.forEach(dca => {
        const div = document.createElement("div");
        div.classList.add("dca-entry", "card", "mb-3", "p-3", "shadow-sm");

        div.innerHTML = `
            <p class="mb-1" data-coin="${dca.coin}"><strong>Coin:</strong> ${dca.coin}</p>

            <p class="mb-1" data-amountInvested="${dca.amountInvested}" data-currency="${dca.currency}">
                <strong>Amount Invested:</strong> ${dca.amountInvested} ${dca.currency.toUpperCase()}
            </p>

            <p class="mb-1"><strong>Price at Buy:</strong> ${dca.priceAtBuy} ${dca.currency.toUpperCase()}</p>
            <p class="mb-1"><strong>Quantity Bought:</strong> ${dca.quantityBought}</p>

            <p class="mb-2" data-date="${new Date(dca.date).toLocaleDateString()}">
                <strong>Date:</strong> ${new Date(dca.date).toLocaleDateString()}
            </p>

            <div class="d-flex gap-2">
                <button class="btn btn-warning btn-sm edit-btn" onclick="editDca('${dca._id}', this)">Edit</button>
                <button class="btn btn-danger btn-sm delete-btn" onclick="deleteDca('${dca._id}')">Delete</button>
            </div>
        `;

        listContainer.appendChild(div);
    });
}

async function editDca(id, btn) {
    setId = id;
    editMode = true;

    const div = btn.closest(".dca-entry") || btn.closest("div");
    const coin = div.querySelector("[data-coin]").getAttribute("data-coin");
    const amountInvested = div.querySelector("[data-amountInvested]").getAttribute("data-amountInvested");
    const currency = div.querySelector("[data-currency]").getAttribute("data-currency");
    const date = div.querySelector("[data-date]").getAttribute("data-date");

    console.log(currency)
    document.getElementById("search-coin").value = coin;
    document.getElementById("amount").value = amountInvested;
    document.getElementById("currency").value = currency.toLowerCase();
    document.getElementById("date").value = new Date(date).toISOString().split("T")[0];

    document.getElementById("submitBtn").textContent = "Update DCA";
    document.getElementById("cancelBtn").style.display = "inline";
}

async function deleteDca(id) {
    const token = localStorage.getItem("accessToken");

    try {
        const res = await fetch(`http://localhost:3000/api/dca/${id}`, {
            method: "DELETE",
            headers: {"Authorization": `Bearer ${token}`}
        });

        if (res.status === 403 || res.status === 401) {
            const newToken = await tryRefresh();
            if (!newToken) return (window.location.href = "login.html");
            localStorage.setItem("accessToken", newToken);
            return;
        }

        loadDca(token);
    } catch (error) {
        console.error("Error deleting DCA entry:", error);
    }
}

async function chechAuth() {
    const accessToken = localStorage.getItem("accessToken");

    if(accessToken){
        const ok = await loadDca(accessToken);
        if(ok) return;

        const newToken = await tryRefresh();
        if(newToken){
            await loadDca(newToken);
            return;
        }
    }else{
        window.location.href = "login.html";
    }
}

async function tryRefresh() {
    try {
        const res = await fetch("http://localhost:3000/api/auth/refresh", {
            method: "POST",
            credentials: "include"
        });

        if(!res.ok) return null;
        const data = await res.json();
        localStorage.setItem("accessToken", data.accessToken);
        return data.accessToken;
    } catch (error) {
        console.error("Error refreshing token:", error);
    }    
}

function resetForm(){
    document.getElementById("dca-form").reset();
    document.getElementById("submitBtn").textContent = "Add DCA";
    document.getElementById("cancelBtn").style.display = "none";
    editMode = false;
    setId = "";
}

chechAuth();