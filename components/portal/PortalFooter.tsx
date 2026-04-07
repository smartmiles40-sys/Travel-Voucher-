export function PortalFooter() {
  const agencyName = process.env.NEXT_PUBLIC_AGENCY_NAME ?? 'nossa agência'

  return (
    <footer
      className="text-center py-8 px-4 mt-8"
      style={{
        backgroundColor: '#09282B',
        borderTopColor: 'rgba(203, 216, 206, 0.1)',
        borderTopWidth: '1px',
        color: '#CBD8CE',
      }}
    >
      <p className="text-xs">
        Documentos preparados por{' '}
        <span style={{ color: '#CCED60' }}>{agencyName}</span>
      </p>
    </footer>
  )
}
