import api from '../services/api';

export const downloadAuthenticatedFile = async (endpoint, fallbackFileName = 'document') => {
  try {
    const res = await api.get(endpoint, { responseType: 'blob' });
    const contentType = res.headers?.['content-type'] || '';

    if (contentType.includes('application/json')) {
      const text = await res.data.text();
      const json = JSON.parse(text);
      if (json.presignedUrl) {
        const link = document.createElement('a');
        link.href = json.presignedUrl;
        link.download = fallbackFileName;
        link.target = '_blank';
        link.rel = 'noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
      }
      throw new Error(json.message || 'Failed to download file.');
    }

    let fileName = fallbackFileName;
    const disposition = res.headers?.['content-disposition'] || '';
    const match = disposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i);
    if (match && match[1]) {
      fileName = decodeURIComponent(match[1]);
    }

    const blobUrl = URL.createObjectURL(res.data);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  } catch (err) {
    let msg = err.message || 'Failed to download file.';
    if (err.response?.data instanceof Blob) {
      try {
        const errText = await err.response.data.text();
        const errJson = JSON.parse(errText);
        if (errJson.message) msg = errJson.message;
      } catch {
        // ignore JSON parse errors
      }
    } else if (err.response?.data?.message) {
      msg = err.response.data.message;
    }
    alert(msg);
  }
};
