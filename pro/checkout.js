(async () => {
  const config = window.TURBOTEST_CONFIG;
  const notice = document.querySelector('#notice');
  const form = document.querySelector('#order');
  const endpoint = config.API_URL + '/website/orders';
  let identity;
  try {
    const response = await fetch(endpoint + '/options');
    if (!response.ok) throw Error();
    const {bot, plans} = await response.json();
    if (bot !== config.BOT_USERNAME || !Array.isArray(plans) || !plans.length) throw Error();
    for (const plan of plans) {
      document.querySelector('#plan').add(new Option(plan.label + ' · ' + plan.price + ' сум', plan.code));
    }
    window.onTurboTestLogin = user => {
      identity = user;
      notice.textContent = 'Telegram: ' + user.first_name;
      form.hidden = false;
    };
    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.dataset.telegramLogin = bot;
    script.dataset.size = 'large';
    script.dataset.onauth = 'onTurboTestLogin(user)';
    document.querySelector('#login').append(script);
  } catch {
    notice.textContent = 'Оплата временно недоступна.';
  }
  form.onsubmit = async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      const response = await fetch(endpoint, {method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({identity, plan:document.querySelector('#plan').value, provider:new FormData(form).get('provider')})});
      if (!response.ok) throw Error();
      const url = new URL((await response.json()).checkout);
      if (!['https://my.click.uz','https://checkout.paycom.uz','https://test.paycom.uz'].includes(url.origin)) throw Error();
      location.assign(url.href);
    } catch {
      notice.textContent = 'Не удалось создать заказ. Войдите в Telegram ещё раз.';
      button.disabled = false;
    }
  };
})();
