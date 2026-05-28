import Validator from 'fastest-validator';

const validator = new Validator();

const phoneRegex = /^(?:\+7|7|8)\s?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/;

const checkoutSchema = {
  customerName: {
    type: 'string',
    empty: false,
    min: 2,
    messages: {
      stringEmpty: 'Введите имя',
      stringMin: 'Имя должно быть не короче 2 символов',
    },
  },

  phone: {
    type: 'string',
    empty: false,
    pattern: phoneRegex,
    messages: {
      stringEmpty: 'Введите телефон',
      stringPattern: 'Введите телефон в формате +7 999 000-00-00',
    },
  },

  email: {
    type: 'email',
    optional: true,
    messages: {
      email: 'Введите корректный email',
    },
  },

  comment: {
    type: 'string',
    optional: true,
    max: 300,
    messages: {
      stringMax: 'Комментарий не должен быть длиннее 300 символов',
    },
  },
};

// Проверяет данные формы оформления заказа по схеме:
// имя, телефон, email и комментарий
export const checkCheckout = validator.compile(checkoutSchema);
