export function processFormData(formData) {
  // Преобразуем entries() в массив пар [ключ, значение] и создаем объект
  return Array.from(formData.entries()).reduce((result, [key, value]) => {
    result[key] = value;
    return result;
  }, {});
}

export function collectState(form) {
  const state = processFormData(new FormData(form));

  return {
    ...state,
  };
}
