describe('Authentication flow', () => {
  it('allows a read/write user to sign up, complete MFA, and edit', () => {
    const email = `rw-${Date.now()}@example.com`
    const password = 'Secret1!'

    cy.visit('/signup', {
      onBeforeLoad(win) {
        win.__authTestApi?.reset()
      },
    })
    cy.get('input[name="email"]').type(email)
    cy.get('input[name="password"]').type(password)
    cy.get('select[name="role"]').select('Read / write')
    cy.contains('button', /create account/i).click()

    cy.url().should('include', '/mfa')
    cy.contains(/account created/i).should('be.visible')

    cy.window().then((win) => {
      const otp = win.__authTestApi?.getLatestOtp?.(email)
      if (!otp) {
        throw new Error('No OTP available for sign up flow')
      }
      cy.get('input[name="otp"]').type(otp)
    })

    cy.contains('button', /verify and continue/i).click()

    cy.url().should('include', '/dashboard')
    cy.contains('[role="row"]', 'BK-1001').as('firstRow')

    cy.get('@firstRow').within(() => {
      cy.get('[data-testid="status-BK-1001"]').as('statusCell').should('have.text', 'Available')
      cy.contains('button', /mark checked out/i).click()
      cy.get('@statusCell').should('have.text', 'Checked Out')
      cy.contains('button', /mark available/i).click()
      cy.get('@statusCell').should('have.text', 'Available')
    })

    cy.contains('button', /log out/i).click()
    cy.url().should('include', '/login')
  })

  it('shows an error when credentials are invalid', () => {
    cy.visit('/login', {
      onBeforeLoad(win) {
        win.__authTestApi?.reset()
      },
    })
    cy.get('input[name="email"]').type('missing@example.com')
    cy.get('input[name="password"]').type('Missing1!')
    cy.contains('button', /continue/i).click()

    cy.url().should('include', '/login')
    cy.contains(/invalid email or password/i).should('be.visible')
  })

  it('prevents read-only users from editing data', () => {
    const email = `ro-${Date.now()}@example.com`
    const password = 'Secret1!'

    cy.visit('/signup', {
      onBeforeLoad(win) {
        win.__authTestApi?.reset()
      },
    })
    cy.get('input[name="email"]').type(email)
    cy.get('input[name="password"]').type(password)
    cy.contains('button', /create account/i).click()

    cy.url().should('include', '/mfa')

    cy.window().then((win) => {
      const otp = win.__authTestApi?.getLatestOtp?.(email)
      if (!otp) {
        throw new Error('No OTP available for read-only flow')
      }
      cy.get('input[name="otp"]').type(otp)
    })

    cy.contains('button', /verify and continue/i).click()

    cy.url().should('include', '/dashboard')
    cy.contains('.records-table__muted', /view only/i).should('exist')
    cy.contains('button', /mark checked out/i).should('not.exist')
    cy.contains(/upgrade to a read\/write/i).should('be.visible')
  })
})
