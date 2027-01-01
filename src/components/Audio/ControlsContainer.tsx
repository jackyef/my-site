interface Props {
  children?: React.ReactNode;
}

export const ControlsContainer = ({ children }: Props) => {
  return <div className="flex items-center gap-3">{children}</div>;
};
