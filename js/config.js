/* Edit this file to change who receives enquiries and calls. */
window.LP = {
  mohit: { name: 'Mohit', whatsapp: '919980721455', email: 'mohitsingh7341@gmail.com' },
  tanak: { name: 'Tanak', whatsapp: '918899401445', email: 'tanakkour@gmail.com' },
  /* Services that go to Tanak. Everything else goes to Mohit. */
  tanakHandles: ['social', 'marketing', 'video'],
  /* Optional: paste a form service URL here (for example from Formspree) and the
     form will submit straight to it instead of opening WhatsApp or email. */
  formEndpoint: '',
  /* Budget choices shown for each service. */
  budgets: {
    social:    ['Under ₹15,000 a month', '₹15,000 to ₹30,000 a month', '₹30,000 to ₹60,000 a month', 'Above ₹60,000 a month', 'Not sure yet'],
    marketing: ['Under ₹25,000', '₹25,000 to ₹50,000', '₹50,000 to ₹1 lakh', 'Above ₹1 lakh', 'Not sure yet'],
    graphic:   ['Under ₹5,000', '₹5,000 to ₹15,000', '₹15,000 to ₹40,000', 'Above ₹40,000', 'Not sure yet'],
    video:     ['Under ₹5,000', '₹5,000 to ₹15,000', '₹15,000 to ₹50,000', 'Above ₹50,000', 'Not sure yet'],
    web:       ['Under ₹15,000', '₹15,000 to ₹40,000', '₹40,000 to ₹1 lakh', 'Above ₹1 lakh', 'Not sure yet'],
    uiux:      ['Under ₹20,000', '₹20,000 to ₹50,000', '₹50,000 to ₹1.5 lakh', 'Above ₹1.5 lakh', 'Not sure yet'],
    dev:       ['Under ₹25,000', '₹25,000 to ₹75,000', '₹75,000 to ₹2 lakh', 'Above ₹2 lakh', 'Not sure yet'],
    ecom:      ['Under ₹30,000', '₹30,000 to ₹75,000', '₹75,000 to ₹2 lakh', 'Above ₹2 lakh', 'Not sure yet'],
    app:       ['Under ₹1 lakh', '₹1 lakh to ₹3 lakh', '₹3 lakh to ₹8 lakh', 'Above ₹8 lakh', 'Not sure yet']
  },
  /* Call slots, India time. Sundays are skipped. */
  slots: ['10:30 am', '12:00 pm', '2:00 pm', '3:30 pm', '5:00 pm', '6:30 pm', '8:00 pm']
};
