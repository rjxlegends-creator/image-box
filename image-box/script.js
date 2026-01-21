document.addEventListener("DOMContentLoaded", () => {

  const SUPABASE_URL = "https://uedsowxakkbnseglrwqc.supabase.co";
  const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVlZHNvd3hha2tibnNlZ2xyd3FjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg5Nzc3MjgsImV4cCI6MjA4NDU1MzcyOH0.fYvYptQJN6ZT9gVHBPbvONFc91piCB61VAdFDq8hd-M";

  const client = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  const loginBtn = document.getElementById("loginBtn");
  const uploadBtn = document.getElementById("uploadBtn");
  const uploadSection = document.getElementById("uploadSection");
  const result = document.getElementById("result");

  loginBtn.addEventListener("click", login);
  uploadBtn.addEventListener("click", uploadImage);

  // 🔐 LOGIN
  async function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const { error } = await client.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      alert(error.message);
      return;
    }

    uploadSection.style.display = "block";
    checkIfUploaded();
  }

  // 🔍 CHECK IF ALREADY UPLOADED
  async function checkIfUploaded() {
    const { data: { user } } = await client.auth.getUser();

    const { data } = await client
      .from("box")
      .select("*")
      .eq("user_email", user.email)
      .single();

    if (data && data.uploaded) {
      uploadBtn.disabled = true;
      uploadBtn.innerText = "Image already locked 🔒";
    }

    showImages();
  }

  // 📤 UPLOAD IMAGE (ONCE)
  async function uploadImage() {
    const file = document.getElementById("imageInput").files[0];
    if (!file) {
      alert("Select an image");
      return;
    }

    const { data: { user } } = await client.auth.getUser();
    const path = `${user.id}.png`;

    await client.storage
      .from("box-images")
      .upload(path, file, { upsert: false });

    const { data } = client.storage
      .from("box-images")
      .getPublicUrl(path);

    await client.from("box").insert({
      user_email: user.email,
      image_url: data.publicUrl,
      uploaded: true
    });

    uploadBtn.disabled = true;
    uploadBtn.innerText = "Image locked 🔒";

    showImages();
  }

  // 🖼️ SHOW IMAGES
  async function showImages() {
    const { data } = await client.from("box").select("*");

    result.innerHTML = "";

    data.forEach(row => {
      const img = document.createElement("img");
      img.src = row.image_url;
      img.style.width = "100%";
      result.appendChild(img);
    });
  }

});
