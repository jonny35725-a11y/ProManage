export const downloadAsJSON = (data: any, filename: string) => {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const downloadAsPDF = (content: string, filename: string) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Kunne ikke åpne nedlastingsvindu. Sjekk at popup-blokkering er deaktivert.');
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <title>${filename}</title>
        <style>
          @media print {
            @page {
              margin: 2cm;
              size: A4;
            }
            body {
              margin: 0;
              padding: 0;
            }
          }
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #1f2937;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
          }
          h1, h2, h3, h4 {
            color: #1f2937;
            margin-top: 1.5em;
            margin-bottom: 0.5em;
          }
          h1 {
            border-bottom: 2px solid #e5e7eb;
            padding-bottom: 10px;
          }
          .metadata {
            background-color: #f9fafb;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .metadata p {
            margin: 5px 0;
          }
          ul {
            margin: 10px 0;
            padding-left: 20px;
          }
          li {
            margin: 5px 0;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 12px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
          }
          th, td {
            border: 1px solid #e5e7eb;
            padding: 8px;
            text-align: left;
          }
          th {
            background-color: #f9fafb;
            font-weight: bold;
          }
          .badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 500;
          }
          .badge-high {
            background-color: #fee2e2;
            color: #991b1b;
          }
          .badge-medium {
            background-color: #fef3c7;
            color: #92400e;
          }
          .badge-low {
            background-color: #dcfce7;
            color: #166534;
          }
        </style>
      </head>
      <body>
        ${content}
        <div class="footer">
          Generert: ${new Date().toLocaleDateString('no-NO')} ${new Date().toLocaleTimeString('no-NO')}
        </div>
      </body>
    </html>
  `);
  printWindow.document.close();

  setTimeout(() => {
    printWindow.print();
  }, 250);
};

export const generateSJAHTML = (sja: any): string => {
  return `
    <h1>${sja.title}</h1>

    <div class="metadata">
      <p><strong>Arbeidssted:</strong> ${sja.location}</p>
      <p><strong>Dato:</strong> ${new Date(sja.date).toLocaleDateString('no-NO')}</p>
      <p><strong>Ansvarlig:</strong> ${sja.responsible}</p>
      <p><strong>Opprettet:</strong> ${new Date(sja.createdAt).toLocaleDateString('no-NO')}</p>
    </div>

    <h2>Beskrivelse av arbeid</h2>
    <p>${sja.workDescription}</p>

    ${sja.participants.length > 0 ? `
      <h2>Deltakere</h2>
      <ul>
        ${sja.participants.map((p: string) => `<li>${p}</li>`).join('')}
      </ul>
    ` : ''}

    <h2>Fareidentifikasjon og tiltak</h2>
    <table>
      <thead>
        <tr>
          <th>Identifisert fare</th>
          <th>Risikonivå</th>
          <th>Forebyggende tiltak</th>
        </tr>
      </thead>
      <tbody>
        ${sja.hazards.map((h: any) => `
          <tr>
            <td>${h.hazard}</td>
            <td>
              <span class="badge badge-${h.risk}">
                ${h.risk === 'high' ? 'Høy' : h.risk === 'medium' ? 'Middels' : 'Lav'}
              </span>
            </td>
            <td>${h.measures}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>

    ${sja.equipment.length > 0 ? `
      <h2>Nødvendig verneutstyr</h2>
      <ul>
        ${sja.equipment.map((e: string) => `<li>${e}</li>`).join('')}
      </ul>
    ` : ''}
  `;
};

export const generateProjectDescriptionHTML = (description: any): string => {
  return `
    <h1>${description.title}</h1>

    <div class="metadata">
      <p><strong>Prosjekt:</strong> ${description.projectName}</p>
      <p><strong>Kunde:</strong> ${description.customerName}</p>
      <p><strong>Opprettet:</strong> ${new Date(description.createdAt).toLocaleDateString('no-NO')}</p>
    </div>

    <h2>Generell beskrivelse</h2>
    <p>${description.description}</p>

    <h2>Arbeidsomfang</h2>
    <p>${description.scope}</p>

    ${description.deliverables.length > 0 ? `
      <h2>Leveranser</h2>
      <ul>
        ${description.deliverables.map((d: string) => `<li>${d}</li>`).join('')}
      </ul>
    ` : ''}

    ${description.timeline ? `
      <h2>Tidsramme</h2>
      <p>${description.timeline}</p>
    ` : ''}

    ${description.requirements.length > 0 ? `
      <h2>Krav og forutsetninger</h2>
      <ul>
        ${description.requirements.map((r: string) => `<li>${r}</li>`).join('')}
      </ul>
    ` : ''}

    ${description.materials.length > 0 ? `
      <h2>Materialer</h2>
      <ul>
        ${description.materials.map((m: string) => `<li>${m}</li>`).join('')}
      </ul>
    ` : ''}

    ${description.workProcess ? `
      <h2>Arbeidsprosess</h2>
      <p>${description.workProcess}</p>
    ` : ''}

    ${description.qualityStandards ? `
      <h2>Kvalitetsstandarder</h2>
      <p>${description.qualityStandards}</p>
    ` : ''}

    ${description.safetyRequirements ? `
      <h2>Sikkerhetskrav</h2>
      <p>${description.safetyRequirements}</p>
    ` : ''}

    ${description.notes ? `
      <h2>Merknader</h2>
      <p>${description.notes}</p>
    ` : ''}
  `;
};

export const generateMedarbeidersamtaleHTML = (meeting: any, employeeName: string): string => {
  return `
    <h1>Medarbeidersamtale - ${meeting.period}</h1>

    <div class="metadata">
      <p><strong>Medarbeider:</strong> ${employeeName}</p>
      <p><strong>Dato:</strong> ${new Date(meeting.date).toLocaleDateString('no-NO')}</p>
      <p><strong>Opprettet:</strong> ${new Date(meeting.createdAt).toLocaleDateString('no-NO')}</p>
    </div>

    <h2>Mål for perioden</h2>
    <p>${meeting.goals}</p>

    <h2>Oppnådde resultater</h2>
    <p>${meeting.achievements}</p>

    ${meeting.challenges ? `
      <h2>Utfordringer</h2>
      <p>${meeting.challenges}</p>
    ` : ''}

    ${meeting.development ? `
      <h2>Utviklingsområder</h2>
      <p>${meeting.development}</p>
    ` : ''}

    ${meeting.feedback ? `
      <h2>Tilbakemelding fra leder</h2>
      <p>${meeting.feedback}</p>
    ` : ''}

    ${meeting.nextSteps ? `
      <h2>Neste steg</h2>
      <p>${meeting.nextSteps}</p>
    ` : ''}
  `;
};

export const generateROSHTML = (ros: any): string => {
  return `
    <h1>${ros.title}</h1>

    <div class="metadata">
      <p><strong>Lokasjon:</strong> ${ros.location}</p>
      <p><strong>Dato:</strong> ${new Date(ros.date).toLocaleDateString('no-NO')}</p>
      <p><strong>Ansvarlig:</strong> ${ros.responsible}</p>
      <p><strong>Opprettet:</strong> ${new Date(ros.createdAt).toLocaleDateString('no-NO')}</p>
    </div>

    ${ros.workDescription ? `
      <h2>Beskrivelse av arbeid</h2>
      <p>${ros.workDescription}</p>
    ` : ''}

    ${ros.participants && ros.participants.length > 0 ? `
      <h2>Deltakere</h2>
      <ul>
        ${ros.participants.map((p: string) => `<li>${p}</li>`).join('')}
      </ul>
    ` : ''}

    <h2>Risikovurdering</h2>
    <table>
      <thead>
        <tr>
          <th>Fare/hendelse</th>
          <th>Sannsynlighet</th>
          <th>Konsekvens</th>
          <th>Risiko</th>
          <th>Tiltak</th>
          <th>Restrisiko</th>
        </tr>
      </thead>
      <tbody>
        ${ros.hazards.map((h: any) => `
          <tr>
            <td>${h.hazard}</td>
            <td>
              <span class="badge badge-${h.probability}">
                ${h.probability === 'high' ? 'Høy' : h.probability === 'medium' ? 'Middels' : 'Lav'}
              </span>
            </td>
            <td>
              <span class="badge badge-${h.consequence}">
                ${h.consequence === 'high' ? 'Høy' : h.consequence === 'medium' ? 'Middels' : 'Lav'}
              </span>
            </td>
            <td>
              <span class="badge badge-${h.risk}">
                ${h.risk === 'high' ? 'Høy' : h.risk === 'medium' ? 'Middels' : 'Lav'}
              </span>
            </td>
            <td>${h.measures}</td>
            <td>
              <span class="badge badge-${h.residualRisk}">
                ${h.residualRisk === 'high' ? 'Høy' : h.residualRisk === 'medium' ? 'Middels' : 'Lav'}
              </span>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
};

export const generateAvvikHTML = (avvik: any): string => {
  const typeLabel = (type: string) => {
    switch(type) {
      case 'ulykke': return 'Ulykke';
      case 'nestenulykke': return 'Nesten-ulykke';
      case 'farlig_forhold': return 'Farlig forhold';
      case 'miljøavvik': return 'Miljøavvik';
      default: return type;
    }
  };

  const severityLabel = (severity: string) => {
    switch(severity) {
      case 'critical': return 'Kritisk';
      case 'high': return 'Høy';
      case 'medium': return 'Middels';
      case 'low': return 'Lav';
      default: return severity;
    }
  };

  const statusLabel = (status: string) => {
    switch(status) {
      case 'open': return 'Åpen';
      case 'in_progress': return 'Under behandling';
      case 'closed': return 'Lukket';
      default: return status;
    }
  };

  return `
    <h1>Avviksrapport: ${avvik.title}</h1>

    <div class="metadata">
      <p><strong>Type:</strong> ${typeLabel(avvik.type)}</p>
      <p><strong>Alvorlighetsgrad:</strong> ${severityLabel(avvik.severity)}</p>
      <p><strong>Lokasjon:</strong> ${avvik.location}</p>
      <p><strong>Dato:</strong> ${new Date(avvik.date).toLocaleDateString('no-NO')} ${avvik.time}</p>
      <p><strong>Rapportert av:</strong> ${avvik.reporter}</p>
      <p><strong>Status:</strong> ${statusLabel(avvik.status)}</p>
    </div>

    <h2>Beskrivelse av avvik</h2>
    <p>${avvik.description}</p>

    ${avvik.immediateActions ? `
      <h2>Umiddelbare tiltak</h2>
      <p>${avvik.immediateActions}</p>
    ` : ''}

    ${avvik.rootCause ? `
      <h2>Årsaksanalyse</h2>
      <p>${avvik.rootCause}</p>
    ` : ''}

    ${avvik.correctiveActions ? `
      <h2>Korrigerende tiltak</h2>
      <p>${avvik.correctiveActions}</p>
    ` : ''}

    ${avvik.witnesses && avvik.witnesses.length > 0 ? `
      <h2>Vitner</h2>
      <ul>
        ${avvik.witnesses.map((w: string) => `<li>${w}</li>`).join('')}
      </ul>
    ` : ''}

    ${avvik.responsible ? `
      <h2>Ansvarlig for oppfølging</h2>
      <p>${avvik.responsible}</p>
      ${avvik.dueDate ? `<p><strong>Frist:</strong> ${new Date(avvik.dueDate).toLocaleDateString('no-NO')}</p>` : ''}
    ` : ''}
  `;
};

export const generateHMSMeetingHTML = (meeting: any): string => {
  return `
    <h1>HMS-møte: ${meeting.title}</h1>

    <div class="metadata">
      <p><strong>Dato:</strong> ${new Date(meeting.date).toLocaleDateString('no-NO')}</p>
      <p><strong>Møteleder:</strong> ${meeting.leader}</p>
      <p><strong>Opprettet:</strong> ${new Date(meeting.createdAt).toLocaleDateString('no-NO')}</p>
    </div>

    ${meeting.participants.length > 0 ? `
      <h2>Deltakere</h2>
      <ul>
        ${meeting.participants.map((p: string) => `<li>${p}</li>`).join('')}
      </ul>
    ` : ''}

    ${meeting.agenda ? `
      <h2>Agenda</h2>
      <p>${meeting.agenda}</p>
    ` : ''}

    ${meeting.discussedTopics ? `
      <h2>Gjennomgåtte emner</h2>
      <p>${meeting.discussedTopics}</p>
    ` : ''}

    ${meeting.decisions ? `
      <h2>Beslutninger</h2>
      <p>${meeting.decisions}</p>
    ` : ''}

    ${meeting.actionItems.length > 0 ? `
      <h2>Tiltak og oppfølging</h2>
      <table>
        <thead>
          <tr>
            <th>Tiltak</th>
            <th>Ansvarlig</th>
            <th>Frist</th>
          </tr>
        </thead>
        <tbody>
          ${meeting.actionItems.map((item: any) => `
            <tr>
              <td>${item.action}</td>
              <td>${item.responsible}</td>
              <td>${item.deadline ? new Date(item.deadline).toLocaleDateString('no-NO') : '-'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    ` : ''}

    ${meeting.notes ? `
      <h2>Merknader</h2>
      <p>${meeting.notes}</p>
    ` : ''}
  `;
};

export const generateHMSTrainingHTML = (training: any): string => {
  return `
    <h1>${training.title}</h1>

    <div class="metadata">
      <p><strong>Type opplæring:</strong> ${training.type}</p>
      <p><strong>Dato:</strong> ${new Date(training.date).toLocaleDateString('no-NO')}</p>
      <p><strong>Instruktør:</strong> ${training.instructor}</p>
      <p><strong>Varighet:</strong> ${training.duration}</p>
      <p><strong>Opprettet:</strong> ${new Date(training.createdAt).toLocaleDateString('no-NO')}</p>
    </div>

    ${training.description ? `
      <h2>Beskrivelse</h2>
      <p>${training.description}</p>
    ` : ''}

    ${training.objectives ? `
      <h2>Læringsmål</h2>
      <p>${training.objectives}</p>
    ` : ''}

    ${training.content ? `
      <h2>Innhold</h2>
      <p>${training.content}</p>
    ` : ''}

    ${training.participants.length > 0 ? `
      <h2>Deltakere</h2>
      <ul>
        ${training.participants.map((p: string) => `<li>${p}</li>`).join('')}
      </ul>
    ` : ''}

    ${training.materials.length > 0 ? `
      <h2>Materiale brukt</h2>
      <ul>
        ${training.materials.map((m: string) => `<li>${m}</li>`).join('')}
      </ul>
    ` : ''}

    ${training.evaluation ? `
      <h2>Evaluering</h2>
      <p>${training.evaluation}</p>
    ` : ''}

    ${training.nextSteps ? `
      <h2>Neste steg</h2>
      <p>${training.nextSteps}</p>
    ` : ''}
  `;
};

export const generateChangeOrderHTML = (changeOrder: any): string => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('no-NO', {
      style: 'currency',
      currency: 'NOK',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'draft': return 'Utkast';
      case 'sent': return 'Sendt';
      case 'approved': return 'Godkjent';
      case 'rejected': return 'Avvist';
      default: return status;
    }
  };

  return `
    <h1>Endringsskjema: ${changeOrder.orderNumber}</h1>

    <div class="metadata">
      <p><strong>Prosjekt:</strong> ${changeOrder.projectName}</p>
      <p><strong>Kunde:</strong> ${changeOrder.customerName}</p>
      <p><strong>Dato:</strong> ${new Date(changeOrder.date).toLocaleDateString('no-NO')}</p>
      <p><strong>Status:</strong> ${getStatusLabel(changeOrder.status)}</p>
      <p><strong>Opprettet:</strong> ${new Date(changeOrder.createdAt).toLocaleDateString('no-NO')}</p>
    </div>

    <h2>Beskrivelse av endring</h2>
    <p>${changeOrder.description}</p>

    ${changeOrder.reason ? `
      <h2>Årsak til endring</h2>
      <p>${changeOrder.reason}</p>
    ` : ''}

    <h2>Opprinnelig arbeid</h2>
    <p>${changeOrder.originalWork}</p>

    <h2>Nytt arbeid</h2>
    <p>${changeOrder.newWork}</p>

    <h2>Prisendring</h2>
    <table>
      <tbody>
        <tr>
          <td><strong>Opprinnelig pris:</strong></td>
          <td style="text-align: right;">${formatCurrency(changeOrder.originalPrice)}</td>
        </tr>
        <tr>
          <td><strong>Ny pris:</strong></td>
          <td style="text-align: right;">${formatCurrency(changeOrder.newPrice)}</td>
        </tr>
        <tr style="border-top: 2px solid #e5e7eb;">
          <td><strong>Prisendring:</strong></td>
          <td style="text-align: right; ${changeOrder.priceChange >= 0 ? 'color: #991b1b;' : 'color: #166534;'}">
            <strong>${formatCurrency(changeOrder.priceChange)}</strong>
          </td>
        </tr>
      </tbody>
    </table>

    ${changeOrder.timeImpact ? `
      <h2>Tidsmessig påvirkning</h2>
      <p>${changeOrder.timeImpact}</p>
    ` : ''}
  `;
};

export const generateSubcontractorHTML = (subcontractor: any): string => {
  return `
    <h1>Underentreprenør: ${subcontractor.name}</h1>

    <div class="metadata">
      <p><strong>Kontaktperson:</strong> ${subcontractor.contactPerson}</p>
      <p><strong>Telefon:</strong> ${subcontractor.phone}</p>
      <p><strong>E-post:</strong> ${subcontractor.email}</p>
      <p><strong>Adresse:</strong> ${subcontractor.address}</p>
      <p><strong>Organisasjonsnummer:</strong> ${subcontractor.orgNumber || '-'}</p>
      ${subcontractor.website ? `<p><strong>Nettside:</strong> ${subcontractor.website}</p>` : ''}
      <p><strong>Opprettet:</strong> ${new Date(subcontractor.createdAt).toLocaleDateString('no-NO')}</p>
    </div>

    <h2>Spesialitet</h2>
    <p>${subcontractor.specialty}</p>

    <h2>Beskrivelse</h2>
    <p>${subcontractor.description}</p>
  `;
};

export const generateQuoteHTML = (quote: any): string => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('no-NO', {
      style: 'currency',
      currency: 'NOK',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Avventer';
      case 'accepted': return 'Godkjent';
      case 'rejected': return 'Avvist';
      case 'expired': return 'Utløpt';
      default: return status;
    }
  };

  return `
    <h1>Pristilbud: ${quote.title}</h1>

    <div class="metadata">
      <p><strong>Underentreprenør:</strong> ${quote.subcontractorName}</p>
      <p><strong>Beløp:</strong> ${formatCurrency(quote.amount)}</p>
      <p><strong>Gyldig til:</strong> ${new Date(quote.validUntil).toLocaleDateString('no-NO')}</p>
      <p><strong>Status:</strong> ${getStatusLabel(quote.status)}</p>
      <p><strong>Mottatt:</strong> ${new Date(quote.receivedAt).toLocaleDateString('no-NO')}</p>
    </div>

    <h2>Beskrivelse</h2>
    <p>${quote.description}</p>

    <h2>Arbeidsomfang</h2>
    <p>${quote.workScope}</p>

    <h2>Leveringstid</h2>
    <p>${quote.deliveryTime}</p>

    <h2>Vilkår</h2>
    <p>${quote.terms}</p>

    ${quote.notes ? `
      <h2>Merknader</h2>
      <p>${quote.notes}</p>
    ` : ''}
  `;
};

export const generateMaintenancePlanHTML = (plan: any): string => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('no-NO', {
      style: 'currency',
      currency: 'NOK',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const totalCost = plan.items?.reduce((sum: number, item: any) => sum + (item.estimatedCost || 0), 0) || 0;

  return `
    <h1>${plan.title}</h1>

    <div class="metadata">
      <p><strong>Prosjekt:</strong> ${plan.projectName}</p>
      <p><strong>Kunde:</strong> ${plan.customerName}</p>
      <p><strong>Gyldig fra:</strong> ${new Date(plan.validFrom).toLocaleDateString('no-NO')}</p>
      ${plan.validTo ? `<p><strong>Gyldig til:</strong> ${new Date(plan.validTo).toLocaleDateString('no-NO')}</p>` : ''}
      <p><strong>Opprettet:</strong> ${new Date(plan.createdAt).toLocaleDateString('no-NO')}</p>
    </div>

    <h2>Beskrivelse</h2>
    <p>${plan.description}</p>

    <h2>Vedlikeholdsoppgaver</h2>
    <table>
      <thead>
        <tr>
          <th>Element</th>
          <th>Oppgave</th>
          <th>Frekvens</th>
          <th>Ansvarlig</th>
          <th style="text-align: right;">Kostnad</th>
        </tr>
      </thead>
      <tbody>
        ${plan.items.map((item: any) => `
          <tr>
            <td>${item.element}</td>
            <td>${item.task}</td>
            <td>${item.frequency}</td>
            <td>${item.responsible || '-'}</td>
            <td style="text-align: right;">${item.estimatedCost ? formatCurrency(item.estimatedCost) : '-'}</td>
          </tr>
          ${item.description ? `
            <tr>
              <td colspan="5" style="background-color: #f9fafb; font-style: italic; font-size: 12px;">
                ${item.description}
              </td>
            </tr>
          ` : ''}
        `).join('')}
      </tbody>
    </table>

    <div style="margin: 20px 0; padding: 15px; background-color: #fef3c7; border-radius: 8px;">
      <p><strong>Total estimert årlig vedlikeholdskostnad:</strong> ${formatCurrency(totalCost)}</p>
    </div>

    ${plan.generalNotes ? `
      <h2>Generelle merknader</h2>
      <p>${plan.generalNotes}</p>
    ` : ''}

    ${plan.contactInfo ? `
      <h2>Kontaktinformasjon</h2>
      <p>${plan.contactInfo}</p>
    ` : ''}
  `;
};
