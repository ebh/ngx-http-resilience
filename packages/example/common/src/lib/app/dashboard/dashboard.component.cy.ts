import {
  HttpResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { of } from 'rxjs';
import { Person } from '../../types';
import { DashboardComponent } from './dashboard.component';

describe(DashboardComponent.name, () => {
  const person: Person = {
    firstName: 'Ada',
    lastName: 'Lovelace',
    dateOfBirth: new Date(1970, 5, 15),
    country: 'England',
  };

  beforeEach(() => {
    cy.mount(DashboardComponent, {
      providers: [
        provideHttpClient(
          withInterceptors([() => of(new HttpResponse({ body: person }))])
        ),
      ],
    });
  });

  it('renders controls, people & log', () => {
    cy.findByText('Running').should('exist');
    cy.findAllByText('Ada Lovelace').should('have.length', 6);
    cy.findAllByText('6/15/70').should('have.length', 6);
    cy.findByRole('columnheader', { name: 'Method' }).should('exist');
  });
});
