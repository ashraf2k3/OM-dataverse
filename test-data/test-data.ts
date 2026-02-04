export const TestData = {
  validCredentials: {
    email: process.env.APP_USERNAME || 'ashraf.a@finstein.ai',
    password: process.env.APP_PASSWORD || 'yxD21p)E1)SL'
  },

  invalidCredentials: {
    email: 'invalid@test.com',
    password: 'WrongPassword',
    captcha: 'WRONG'
  },

  emptyCredentials: {
    email: '',
    password: '',
    captcha: ''
  },

  urls: {
    baseUrl: process.env.baseURL || 'http://13.200.195.132/',
    loginPage: process.env.baseURL || 'http://13.200.195.132/',
    // Flexible URL pattern for post-login validation (matches IP, dashboard, or home)
    expectedUrlAfterLogin: /13\.200\.195\.132|dashboard|home|dataverse/
  },

  errorMessages: {
    emailRequired: 'Please enter an email address',
    passwordRequired: 'Password is required',
    captchaRequired: 'Please enter captcha code'
  }
};