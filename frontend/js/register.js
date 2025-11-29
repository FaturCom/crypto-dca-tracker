document.getElementById("register-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    try {
        const res = await fetch("http://localhost:3000/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            "credentials": "include",
            body: JSON.stringify({username, email, password, confirmPassword})
        })

        if(res.ok){
            const data = await res.json();
            localStorage.setItem("accessToken", data.accessToken);
            window.location.href = "dca.html";
            return;
        }

        const errorData = await res.json();
        console.log("Registration failed:", errorData.error);
    } catch (error) {
        console.error("An error occurred during registration:", error);
    }
});