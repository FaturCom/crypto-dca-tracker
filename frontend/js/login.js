document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const res = await fetch("http://localhost:3000/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            "credentials": "include",
            body: JSON.stringify({email, password})
        })

        if(res.ok){
            const data = await res.json();
            localStorage.setItem("accessToken", data.accessToken);
            window.location.href = "dca.html";
            return;
        }

        const errorData = await res.json();
        console.log("Login failed:", errorData.error);
    } catch (error) {
        console.error("An error occurred during login:", error);
    }
})