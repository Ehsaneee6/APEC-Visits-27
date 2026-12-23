import { API_BASE_URL } from "@/lib/api";
import { apiRequest } from "@/lib/apiClient";

export const INTERVIEW_NOTES_MAX_LENGTH = 6000;

export function getEvaluationPhotoUrl(evaluation) {
  const image = evaluation?.notes_image_url || evaluation?.notes_image;
  if (!image) return "";
  if (/^(https?:|data:|blob:)/i.test(image)) return image;

  const path = image.startsWith("/storage/")
    ? image
    : `/storage/${image.replace(/^\/+/, "")}`;
  return `${API_BASE_URL}${path}`;
}

export function saveEvaluation({ id, formId, values, photo }) {
  const path = id ? `/api/evaluations/${id}` : "/api/evaluations";

  if (!photo) {
    return apiRequest(path, {
      method: id ? "PATCH" : "POST",
      body: id ? values : { form_id: formId, ...values },
    });
  }

  const body = new FormData();
  Object.entries(id ? values : { form_id: formId, ...values }).forEach(([key, value]) => {
    body.append(key, String(value));
  });
  body.append("notes_image", photo);
  if (id) body.append("_method", "PATCH");

  return apiRequest(path, { method: "POST", body });
}
