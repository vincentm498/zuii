import { useRef, useState } from 'react';

export interface TagsInputProps {
	value?: string[];
	defaultValue?: string[];
	onChange?: (value: string[]) => void;
	placeholder?: string;
	disabled?: boolean;
	name?: string;
	className?: string;
}

export const TagsInput = ({
	value,
	defaultValue = [],
	onChange = () => {},
	placeholder = '',
	disabled = false,
	name,
	className = '',
}: TagsInputProps) => {

	const [saisie, setSaisie] = useState('');
	const [tagsInternes, setTagsInternes] = useState<string[]>(defaultValue);
	const [selectAll, setSelectAll] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);

	const tags = value ?? tagsInternes;

	const changer = (newTags: string[]) => {
		if (value === undefined) {
			setTagsInternes(newTags);
		}
		onChange(newTags);
	};

	const add = (texte = saisie) => {
		const nouveaux = texte
			.split(',')
			.map((tag) => tag.trim())
			.filter((tag, index, liste) => tag !== '' && !tags.some((existant) => existant.toLowerCase() === tag.toLowerCase()) && liste.findIndex((autre) => autre.toLowerCase() === tag.toLowerCase()) === index);
		if (nouveaux.length > 0) {
			changer([...tags, ...nouveaux]);
		}
		setSaisie('');
	};

	const remove = (index: number) => {
		changer(tags.filter((_, i) => i !== index));
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		const raccourci = e.ctrlKey || e.metaKey;
		const touche = e.key.toLowerCase();

		if (selectAll) {
			if (e.key === 'Backspace' || e.key === 'Delete') {
				e.preventDefault();
				changer([]);
				setSelectAll(false);
				return;
			}
			if (raccourci && (touche === 'x' || touche === 'c')) {
				e.preventDefault();
				navigator.clipboard?.writeText(tags.join(', '));
				if (touche === 'x') {
					changer([]);
					setSelectAll(false);
				}
				return;
			}
			if (!['Control', 'Meta', 'Shift', 'Alt'].includes(e.key)) {
				setSelectAll(false);
			}
		}

		if (raccourci && touche === 'a' && saisie === '' && tags.length > 0) {
			e.preventDefault();
			setSelectAll(true);
		} else if (e.key === 'Enter' || e.key === ',') {
			e.preventDefault();
			add();
		} else if (e.key === 'Backspace' && saisie === '' && tags.length > 0) {
			remove(tags.length - 1);
		}
	};

	return (
		<div
			className={`form-control form__input tags-input ${disabled ? 'tags-input--disabled' : ''} ${selectAll ? 'tags-input--tout-selectionne' : ''} ${className}`}
			onClick={() => {
				setSelectAll(false);
				inputRef.current?.focus();
			}}
		>
			{tags.map((tag, index) => (
				<span key={tag} className="tags-input__tag">
					{tag}
					{!disabled && (
						<button
							type="button"
							className="tags-input__remove"
							onClick={(e) => {
								e.stopPropagation();
								remove(index);
							}}
						/>
					)}
				</span>
			))}
			{name && (
				<select multiple hidden name={name} value={tags} disabled={disabled} onChange={() => {}}>
					{tags.map((tag) => (
						<option key={tag} value={tag}>{tag}</option>
					))}
				</select>
			)}
			<input
				ref={inputRef}
				type="text"
				className="tags-input__input"
				value={saisie}
				placeholder={tags.length === 0 ? placeholder : ''}
				disabled={disabled}
				onChange={(e) => {
					if (e.target.value.includes(',')) {
						add(e.target.value);
					} else {
						setSaisie(e.target.value);
					}
				}}
				onKeyDown={handleKeyDown}
				onBlur={() => setSelectAll(false)}
			/>
		</div>
	);
};
