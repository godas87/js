class textAreaCount {

    constructor(paramTextArea) {
        this.target = (paramTextArea) ? paramTextArea : 'txt-descricao';
        this.textArea = document.getElementById(this.target);
        this.textAreaQts = document.getElementById('qts');
        this.countTextAreaLength();
    }

    countTextAreaLength() {
        this.textAreaQts.innerHTML = (this.textArea.maxLength - this.textArea.value.length);
        //check key down
        this.textArea.onkeyup = () => {
            this.textAreaQts.innerHTML = (this.textArea.maxLength - this.textArea.value.length);
        };
    }
}