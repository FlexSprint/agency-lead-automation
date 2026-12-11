import { apiRequest } from "./api";

function toQuery(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, value);
    }
  });
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export function fetchFollowUps(token, params) {
  return apiRequest(`/api/follow-ups${toQuery(params)}`, { token });
}

export function createFollowUp(token, leadId, payload) {
  return apiRequest(`/api/leads/${leadId}/follow-ups`, {
    method: "POST",
    body: payload,
    token,
  });
}

export function completeFollowUp(token, id) {
  return apiRequest(`/api/follow-ups/${id}/complete`, {
    method: "POST",
    token,
  });
}

export function cancelFollowUp(token, id) {
  return apiRequest(`/api/follow-ups/${id}/cancel`, {
    method: "POST",
    token,
  });
}

export function retryFollowUp(token, id) {
  return apiRequest(`/api/follow-ups/${id}/retry`, {
    method: "POST",
    token,
  });
}
