// types.ts - Updated with FileData interface and file-specific types

/**
 * Represents the type of form
 */
export enum FormType {
  Regular = 'regular',
  Auth = 'auth',
}

/**
 * Represents the type of form field
 */
export enum FieldType {
  Text = 'text',
  Textarea = 'textarea',
  Number = 'number',
  Select = 'select',
  MultiSelect = 'multiselect',
  Checkbox = 'checkbox',
  Radio = 'radio',
  Date = 'date',
  Time = 'time',
  DateTime = 'datetime',
  Email = 'email',
  Password = 'password',
  File = 'file',
  Image = 'image',
  Group = 'group',
  Array = 'array',
  OneOf = 'oneOf',
  AnyOf = 'anyOf',
  Switch = 'switch',
  Slider = 'slider',
  Rating = 'rating',
  Object = 'object',
  RichText = 'richtext',
  Color = 'color',
  Hidden = 'hidden',
  Section = 'section',
  Custom = 'custom',
  API = 'api',
  Auth = 'auth',
  Branch = 'branch',
}

/**
 * Represents the type of condition for field visibility, enablement, etc.
 */
export enum ConditionType {
  Simple = 'simple',
  And = 'and',
  Or = 'or',
  Not = 'not',
  Exists = 'exists',
  Expression = 'expression',
}

/**
 * Represents the type of validation for field values
 */
export enum ValidationType {
  Required = 'required',
  RequiredIf = 'requiredIf',
  MinLength = 'minLength',
  MaxLength = 'maxLength',
  Pattern = 'pattern',
  Min = 'min',
  Max = 'max',
  Email = 'email',
  URL = 'url',
  Custom = 'custom',
  Unique = 'unique',
  FileType = 'fileType',
  FileSize = 'fileSize',
  ImageDimensions = 'imageDimensions',
  Dependency = 'dependency',
}

/**
 * Defines how options are sourced for select-type fields
 */
export enum OptionsType {
  Static = 'static',
  Dynamic = 'dynamic',
  Dependent = 'dependent',
}

/**
 * Defines the available authentication strategies
 */
export enum AuthStrategy {
  OAuth2 = 'oauth2',
  Basic = 'basic',
  APIKey = 'apikey',
  JWT = 'jwt',
  SAML = 'saml',
  Custom = 'custom',
}

/**
 * Represents file data structure for file/image fields
 */
export interface FileData {
  id?: string
  fileName: string
  ext?: string
  size?: number // Formatted size (e.g., "1.5 MB")
  sizeInText?: string // Formatted size (e.g., "1.5 MB")
  sizeBytes?: number // Raw size in bytes
  mimeType?: string
  storageKey?: string
  url?: string // Content URL (for viewing/preview)
  downloadUrl?: string // Download URL (for downloading)
  src?: string // Alias for URL (backward compatibility)
  path?: string // Path (backward compatibility)
  isPublic?: boolean
  uploadedAt?: string
}

/**
 * Configuration for file field validation and behavior
 */
export interface FileFieldConfig {
  acceptedFileTypes?: string[] // MIME types or extensions
  maxFileSize?: number // Maximum file size in bytes
  minFileSize?: number // Minimum file size in bytes
  allowMultiple?: boolean // Allow multiple file selection
  showModeToggle?: boolean // Show text/file mode toggle
  maxImageWidth?: number // Maximum image width (for images)
  maxImageHeight?: number // Maximum image height (for images)
  minImageWidth?: number // Minimum image width (for images)
  minImageHeight?: number // Minimum image height (for images)
  requireImageDimensions?: boolean // Require specific image dimensions
}

/**
 * Represents a single option for select-type fields
 */
export interface Option {
  value: any
  label: string
  icon?: string
}

/**
 * Represents a condition for field visibility, enablement, etc.
 */
export interface Condition {
  type: ConditionType
  field?: string
  value?: any
  operator?: string
  conditions?: Condition[]
  expression?: string
  message?: string
}

/**
 * Represents a validation rule for a field
 */
export interface ValidationRule {
  type: ValidationType
  message: string
  parameters?: any
}

/**
 * Defines where to get dynamic options from
 */
export interface DynamicSource {
  type: string
  endpoint?: string
  method?: string
  headers?: Record<string, string>
  parameters?: Record<string, any>
  valuePath?: string
  labelPath?: string
  refreshOn?: string[]
  functionName?: string
  functionConfig?: DynamicFieldConfig
  directFunction?: DynamicFunction
}

/**
 * Defines how options depend on other field values
 */
export interface OptionsDependency {
  field: string
  valueMap?: Record<string, Option[]>
  expression?: string
}

/**
 * Configuration for field options (select, multiselect, etc.)
 */
export interface OptionsConfig {
  type: OptionsType
  static?: Option[]
  dynamicSource?: DynamicSource
  dependency?: OptionsDependency
}

/**
 * Configuration for dynamic field functions
 */
export interface DynamicFieldConfig {
  functionName: string
  arguments?: Record<string, any>
  transformerName?: string
  transformerParams?: Record<string, any>
}

/**
 * A function that can be called at runtime
 */
export type DynamicFunction = (
  args: Record<string, any>,
  formState: Record<string, any>,
) => Promise<any> | any

/**
 * A function that transforms data
 */
export type DataTransformer = (
  data: any,
  params: Record<string, any>,
) => Promise<any> | any

export interface DefaultWhen {
  condition: Condition
  value: any
}

/**
 * Represents a single form field with all its properties
 * Updated to properly handle FileData for file fields
 */
export interface Field {
  id: string
  type: FieldType
  label: string
  required: boolean
  requiredIf?: Condition
  visible?: Condition
  enabled?: Condition
  defaultValue?: any
  defaultWhen?: DefaultWhen[]
  placeholder?: string
  helpText?: string
  validationRules?: ValidationRule[]
  properties?: Record<string, any>
  order: number
  options?: OptionsConfig
  nested?: Field[]
  // File-specific configuration
  fileConfig?: FileFieldConfig
}

/**
 * Represents a validation error for a specific field
 */
export interface ValidationError {
  fieldId: string
  message: string
  ruleType: string
}

/**
 * Holds the result of validating the entire form
 */
export interface ValidationResult {
  valid: boolean
  errors?: ValidationError[]
}

/**
 * Represents the entire form structure
 */
export interface FormSchema {
  id: string
  title: string
  description?: string
  type: FormType
  authType?: AuthStrategy
  fields: Field[]
  properties?: Record<string, any>
}

/**
 * Type guard to check if a value is FileData
 */
export function isFileData(value: any): value is FileData {
  return (
    value &&
    typeof value === 'object' &&
    typeof value.fileName === 'string' &&
    value.fileName.length > 0 &&
    (value.url || value.src || value.path || value.downloadUrl)
  )
}

/**
 * Type guard to check if a field is a file field
 */
export function isFileField(field: Field): boolean {
  return field.type === FieldType.File || field.type === FieldType.Image
}
