App.modules['added-variant'] = (root) => {

    const variantBtn = root.querySelectorAll('.added-variant-btn');
    const originVariantLength = document.querySelectorAll('.product-option.丈 .product-option__value')


    function init(){
        controlVariantBtn()

        variantBtn.forEach((btn)=>{            
            btn.addEventListener('click',()=>{
                variantBtn.forEach((e)=>e.classList.remove('active'));
                btn.classList.add('active');
                controlVariantBtn();
            })
        })

        function controlVariantBtn(){
            let btnValue = root.querySelector('.added-variant-btn.active').dataset.addedOption;
            const originVariant = document.querySelectorAll(`.product-option.丈 .product-option__value[data-value*='${btnValue}']`)
            originVariant[0].querySelector('label').click();

            originVariantLength.forEach((e)=>{
                const value = e.dataset.value;
                if (value.includes(btnValue)){
                    e.style.display = "block";
                } else {
                    e.style.display = "none";
                }
            })
        }
    }
    function destroy(){

    }

    return { init, destroy };
}