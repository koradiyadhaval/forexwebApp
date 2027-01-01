
interface AppTextViewProps{
className:string;
children:any
}

export const AppTextView=(props:AppTextViewProps)=>{

    return (
        <div className={props?.className}>
             {props?.children}
        </div>
    )
}