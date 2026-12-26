const form = document.querySelector("#registration-form");
const statusMessage = document.querySelector("#form-status");
const submitButton = document.querySelector(".submit-button");
const cepInput = document.querySelector("#cep");
const cepButton = document.querySelector("#lookup-cep");
const cepStatus = document.querySelector("#cep-status");
const bannerImage = document.querySelector("#banner-image");

if (new URLSearchParams(window.location.search).get("cabecalho") === "presidente") {
  bannerImage.src = "cabecalho-presidente.jpeg";
  bannerImage.alt = "Federação Espírita Afro Brasileira — Ficha de Cadastro — Presidente";
}

let settings;
let activeCepController;
let lastAutoLookup = "";

async function lookupAddress() {
  const cep = cepInput.value.replace(/\D/g, "");
  if (cep.length !== 8) {
    cepStatus.textContent = "Digite os oito números do CEP para fazer a busca.";
    return;
  }

  activeCepController?.abort();
  const controller = new AbortController();
  activeCepController = controller;
  cepButton.disabled = true;
  cepStatus.textContent = "Buscando endereço…";

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`ViaCEP respondeu com status ${response.status}.`);
    }

    const address = await response.json();
    if (activeCepController !== controller) {
      return;
    }
    if (address.erro) {
      cepStatus.textContent = "CEP não encontrado. Confira os números e tente novamente.";
      return;
    }

    document.querySelector("#endereco").value = address.logradouro || "";
    document.querySelector("#bairro").value = address.bairro || "";
    document.querySelector("#cidade").value = address.localidade || "";
    document.querySelector("#estado").value = address.uf || "";
    cepStatus.textContent = "Endereço preenchido. Confira os dados antes de enviar.";
  } catch (error) {
    if (error.name === "AbortError") {
      return;
    }
    console.error("Falha ao consultar o CEP no ViaCEP:", error);
    cepStatus.textContent = "Não foi possível consultar o CEP. Tente novamente.";
  } finally {
    if (activeCepController === controller) {
      activeCepController = undefined;
      cepButton.disabled = false;
    }
  }
}

cepInput.addEventListener("input", () => {
  const cep = cepInput.value.replace(/\D/g, "");
  if (activeCepController) {
    activeCepController.abort();
    activeCepController = undefined;
    cepButton.disabled = false;
  }

  if (cep.length === 8 && cep !== lastAutoLookup) {
    lastAutoLookup = cep;
    lookupAddress();
  } else if (cep.length !== 8) {
    lastAutoLookup = "";
    cepStatus.textContent = "";
  }
});

cepButton.addEventListener("click", () => {
  lookupAddress();
});

async function loadSettings() {
  const response = await fetch("./config.json");
  if (!response.ok) {
    throw new Error(`Não foi possível carregar config.json (${response.status}).`);
  }

  const loadedSettings = await response.json();
  if (
    typeof loadedSettings.whatsappNumber !== "string" ||
    !Array.isArray(loadedSettings.requiredFields) ||
    !loadedSettings.requiredFields.every((field) => typeof field === "string")
  ) {
    throw new Error("Verifique whatsappNumber e requiredFields em config.json.");
  }

  const fields = [...form.querySelectorAll("input")];
  const fieldIds = new Set(fields.map((field) => field.id));
  const unknownFields = loadedSettings.requiredFields.filter((id) => !fieldIds.has(id));
  if (unknownFields.length > 0) {
    throw new Error(`Campo obrigatório não encontrado: ${unknownFields.join(", ")}.`);
  }

  for (const field of fields) {
    field.required = loadedSettings.requiredFields.includes(field.id);
    field.labels[0]?.querySelector(".required-mark")?.toggleAttribute("hidden", !field.required);
  }

  settings = loadedSettings;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  statusMessage.textContent = "";

  if (!form.reportValidity()) {
    return;
  }

  const phoneNumber = settings.whatsappNumber.replace(/\D/g, "");
  if (!/^\d{10,15}$/.test(phoneNumber)) {
    statusMessage.textContent =
      "Configure um número de WhatsApp válido em config.json (com DDI e DDD).";
    return;
  }

  const lines = [
    `*${settings.organizationName || "Federação Espírita Afro Brasileira"}*`,
    `*${settings.formTitle || "Ficha de Cadastro"}*`,
    "",
  ];

  for (const field of form.querySelectorAll("input")) {
    const value = field.value.trim();
    if (value) {
      lines.push(`*${field.name}:* ${value}`);
    }
  }

  const whatsappUrl = new URL(`https://wa.me/${phoneNumber}`);
  whatsappUrl.searchParams.set("text", lines.join("\n"));
  window.open(whatsappUrl.toString(), "_blank", "noopener,noreferrer");
});

loadSettings().catch((error) => {
  submitButton.disabled = true;
  statusMessage.textContent = error.message;
});
