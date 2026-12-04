/* ============================================================================
   AWS-CONFIG.JS : Configuration Cloud AWS de BBRS Morphix IT Solutions
   Remplacez API_URL par l'adresse Invoke URL de votre API Gateway AWS
   (exemple : "https://56gt2wqpti.execute-api.eu-north-1.amazonaws.com")
   ============================================================================ */

(function () {
  const DEFAULT_AWS_API_URL = "https://56gt2wqpti.execute-api.eu-north-1.amazonaws.com";

  /* En aperçu local (localhost ou environnement de test), bascule automatiquement
     sur le serveur local si aucune URL AWS personnalisée n'a été forcée */
  const host = (typeof location !== "undefined" && location.hostname) || "";
  const isLocalPreview =
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".e2b.app");

  const savedOverride =
    typeof localStorage !== "undefined"
      ? (localStorage.getItem("bbrs_aws_api_override") || "").trim()
      : "";

  const activeApiUrl = (
    savedOverride ||
    (isLocalPreview ? location.origin : DEFAULT_AWS_API_URL)
  ).replace(/\/+$/, "");

  window.AWS_CONFIG = {
    API_URL: activeApiUrl,
    PRODUCTION_API_URL: DEFAULT_AWS_API_URL,
    REGION: "eu-north-1",
    IS_LOCAL_PREVIEW: isLocalPreview && !savedOverride
  };
})();
