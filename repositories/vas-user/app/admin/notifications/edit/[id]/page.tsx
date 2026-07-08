'use client'

import NotificationFormPage from '../../create/page'

export default function EditNotificationPage({ params }: { params: { id: string } }) {
    return <NotificationFormPage params={params} />
}
