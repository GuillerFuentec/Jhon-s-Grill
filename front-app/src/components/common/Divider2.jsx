import clsx from 'clsx'

export function Divider2({ message = '', className, soft = false, }) {
    return (
        <div className="flex items-center">
            <div aria-hidden="true" className="w-full border-t border-gray-300 dark:border-white/15" />
            <div className="relative flex justify-center">
                {
                    message.length > 0 ?
                        (<span className={clsx(
                            className,
                            'w-full border-t',
                            soft && 'border-zinc-950/5 dark:border-white/5',
                            !soft && 'border-zinc-950/10 dark:border-white/10'
                        )}>
                            {message}
                        </span>) :
                        (<span className={clsx(
                            className,
                            'w-full border-t',
                            soft && 'border-zinc-950/5 dark:border-white/5',
                            !soft && 'border-zinc-950/10 dark:border-white/10'
                        )} />)
                }
            </div>
            <div aria-hidden="true" className="w-full border-t border-gray-300 dark:border-white/15" />
        </div>
    )
}