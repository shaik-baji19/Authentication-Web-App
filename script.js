import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, signInWithCustomToken, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, setLogLevel } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = JSON.parse(typeof __firebase_config !== 'undefined' ? __firebase_config : '{}');
const customAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

let app;
let auth;
let db;
const messageBox = document.getElementById('message-box');
const loginTab = document.getElementById('login-tab');
const signupTab = document.getElementById('signup-tab');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const loginButton = document.getElementById('login-button');
const signupButton = document.getElementById('signup-button');
const loginEmailInput = document.getElementById('login-email');
const loginPasswordInput = document.getElementById('login-password');
const signupEmailInput = document.getElementById('signup-email');
const signupPasswordInput = document.getElementById('signup-password');
const signupConfirmPasswordInput = document.getElementById('signup-confirm-password');

function displayMessage(message, type) {
    messageBox.textContent = message;
    messageBox.className = `message-box visible ${type}`;
    setTimeout(() => {
        messageBox.classList.remove('visible');
    }, 5000);
}

async function initFirebase() {
    if (Object.keys(firebaseConfig).length === 0) {
        console.error("Firebase config is missing. Cannot initialize.");
        return;
    }
    try {
        app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);
        setLogLevel('Debug');
        if (customAuthToken) {
            await signInWithCustomToken(auth, customAuthToken);
        } else {
            await signInAnonymously(auth);
        }
    } catch (error) {
        console.error("Firebase Initialization/Initial Auth Error:", error);
        displayMessage(`Initialization Error: ${error.message}`, 'error');
    }
}

function switchView(view) {
    if (view === 'login') {
        loginTab.classList.add('active');
        signupTab.classList.remove('active');
        loginForm.classList.remove('form-hidden');
        signupForm.classList.add('form-hidden');
    } else if (view === 'signup') {
        loginTab.classList.remove('active');
        signupTab.classList.add('active');
        loginForm.classList.add('form-hidden');
        signupForm.classList.remove('form-hidden');
    }
    messageBox.classList.remove('visible');
}

loginTab.addEventListener('click', () => switchView('login'));
signupTab.addEventListener('click', () => switchView('signup'));

async function handleLogin(e) {
    e.preventDefault();
    if (!auth) {
        displayMessage("App not initialized. Please wait.", 'error');
        return;
    }
    const email = loginEmailInput.value;
    const password = loginPasswordInput.value;
    if (!email || !password) {
        displayMessage("Please enter both email and password.", 'error');
        return;
    }
    loginButton.disabled = true;
    loginButton.textContent = 'Logging In...';
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        displayMessage(`Login successful! Welcome, user: ${user.uid.substring(0, 8)}...`, 'success');
    } catch (error) {
        let errorMessage = "Login failed. Check your email and password.";
        if (error.code === 'auth/user-not-found') {
            errorMessage = "No account found with this email.";
        } else if (error.code === 'auth/wrong-password') {
            errorMessage = "Incorrect password. Please try again.";
        }
        displayMessage(errorMessage, 'error');
    }
    loginButton.disabled = false;
    loginButton.textContent = 'Login';
}

async function handleSignUp(e) {
    e.preventDefault();
    if (!auth) {
        displayMessage("App not initialized. Please wait.", 'error');
        return;
    }
    const email = signupEmailInput.value;
    const password = signupPasswordInput.value;
    const confirmPassword = signupConfirmPasswordInput.value;
    if (!email || !password || !confirmPassword) {
        displayMessage("Please fill out all fields.", 'error');
        return;
    }
    if (password.length < 6) {
        displayMessage("Password must be at least 6 characters.", 'error');
        return;
    }
    if (password !== confirmPassword) {
        displayMessage("Passwords do not match.", 'error');
        return;
    }
    signupButton.disabled = true;
    signupButton.textContent = 'Creating Account...';
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        displayMessage(`Account created successfully! You are now logged in.`, 'success');
        
        setTimeout(() => switchView('login'), 2000); 
    } catch (error) {
        let errorMessage = "Sign Up failed.";
        if (error.code === 'auth/email-already-in-use') {
            errorMessage = "This email address is already in use.";
        } else if (error.code === 'auth/invalid-email') {
            errorMessage = "The email address is not valid.";
        }
        displayMessage(errorMessage, 'error');
    }
    signupButton.disabled = false;
    signupButton.textContent = 'Create Account';
}

document.querySelectorAll('.toggle-password').forEach(toggle => {
    toggle.addEventListener('click', () => {
        const targetId = toggle.getAttribute('data-target');
        const targetInput = document.getElementById(targetId);
        if (targetInput) {
            const isPassword = targetInput.type === "password";
            targetInput.type = isPassword ? "text" : "password";
            if (isPassword) {
                toggle.classList.remove('fa-eye-slash');
                toggle.classList.add('fa-eye');
            } else {
                toggle.classList.remove('fa-eye');
                toggle.classList.add('fa-eye-slash');
            }
        }
    });
});
if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
}
if (signupForm) {
    signupForm.addEventListener('submit', handleSignUp);
}
initFirebase();
