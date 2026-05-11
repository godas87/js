class datePickerConfig {

    constructor() {
        this.datePickerConfig();
    }

    datePickerConfig() {
      jQuery('[data-toggle="datepicker"]').datepicker({
        language: 'pt-BR',
        format: 'dd/mm/YYYY', // Formato da data
        days: ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],
        daysShort: ['D','S','T','Q','Q','S','S'],
        daysMin: ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'],
        months: ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'],
        monthsShort: ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'],
        nextText: 'Próximo',
        prevText: 'Anterior'
      });
    };

}